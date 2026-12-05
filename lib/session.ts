import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/api";
import { actionRedirect, loginPath, safeNext } from "@/lib/forms";

/**
 * Keeps the login token in a cookie, after login or sign up (server only).
 * httpOnly: the JavaScript of the page can't read it. 7 days, like the token.
 */
export async function saveToken(token: string) {
  (await cookies()).set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60,
    //the browser sends it only with the Kasa requests (nx-lab.com/kasa/...), not with the
    //requests of the other apps of the domain. It does not protect Kasa from them (same origin)
    path: process.env.BASE_PATH || "/",
  });
}

/**
 * Removes the login cookie (logout). Same path as when it was saved, or the browser keeps it.
 */
export async function deleteToken() {
  (await cookies()).delete({ name: "token", path: process.env.BASE_PATH || "/" });
}

/**
 * Gives the login token saved in the cookie, or null when the user is not logged in.
 */
export async function getToken() {
  return (await cookies()).get("token")?.value ?? null;
}

/**
 * Reads the user id written inside the token. Not a security check: the API checks the token
 * on each call.
 * @returns null when the cookie does not hold a real token (changed by hand): logged out
 */
function readToken(token: string): number | null {
  try {
    const data = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString());
    return Number.isInteger(data?.id) ? data.id : null;
  } catch (err) {
    console.log(err);
    return null;
  }
}

/**
 * Gives the login token and the user id written inside it, or null when there is no
 * readable token. The API has not checked the token yet.
 */
export async function getLogin() {
  const token = await getToken();
  const id = token ? readToken(token) : null;
  return token && id !== null ? { token, id } : null;
}

/**
 * Gives the logged-in user as the API knows it now (current name and photo), so it also checks
 * the login. null when the user is logged out: no cookie, bad token, token refused or account deleted.
 */
export async function getCurrentUser() {
  const login = await getLogin();
  return login ? getUser(login.token, login.id) : null;
}

/**
 * Login and sign-up pages: a user already logged in goes at once to "next" (or home).
 * When the API is down the form is shown anyway (sending it gives the error message).
 * @param next the "?next=" value of the page
 */
export async function leaveIfLoggedIn(next: unknown) {
  let loggedIn = false;
  try {
    loggedIn = (await getCurrentUser()) !== null;
  } catch (err) {
    console.log(err);
  }
  if (loggedIn) redirect(safeNext(next));
}

/**
 * For a Server Action whose token the API refused (too old): removes the cookie, so the menu
 * no longer shows a logged-in user, then opens the login page.
 * @param next page to open again after login
 */
export async function logInAgain(next: string): Promise<never> {
  await deleteToken();
  return actionRedirect(loginPath(next));
}
