import { headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Login page that comes back to the given page after login.
 * @param next page inside the site, for example "/messagerie?avec=2"
 */
export function loginPath(next: string) {
  return `/connexion?next=${encodeURIComponent(next)}`;
}

/**
 * Same as loginPath, for a page whose login token the API refused (too old): the route
 * app/connexion-expiree first removes the cookie (a page cannot change cookies).
 */
export function expiredPath(next: string) {
  return `/connexion-expiree?next=${encodeURIComponent(next)}`;
}

/**
 * Text of a form field, without the spaces around it.
 * Forms send new lines as "\r\n": they become "\n" (the length the field counted).
 */
export function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim().replaceAll("\r\n", "\n");
}

/**
 * Page to open after login or sign-up ("?next=/messagerie"), only when it stays on this site.
 * The address is read like the browser reads it, not as text: "//other-site.com" or
 * "/\t/other-site.com" would leave the site. "/.//other-site.com" stays here but gives the
 * path "//other-site.com", which would leave it too.
 * The login and sign-up pages send a logged-in user to "next": "next" = one of them would loop.
 * @returns the path with its "?..." and "#...", or "/" when it is not safe
 */
export function safeNext(next: unknown) {
  const origin = "http://kasa.local";
  const url = typeof next === "string" ? URL.parse(next, origin) : null;
  if (!url || url.origin !== origin || url.pathname.startsWith("//")) return "/";
  if (/^\/(connexion|inscription)(\/|$)/.test(url.pathname)) return "/";
  return url.pathname + url.search + url.hash;
}

/**
 * redirect() for the Server Actions. Without JavaScript the form is a normal POST, and Next
 * 16.4 forgets the site folder (BASE_PATH, "/kasa" online) in its answer: it is added here.
 * With JavaScript (the "next-action" header) Next adds it itself.
 * @param path path inside the site, for example "/messagerie"
 */
export async function actionRedirect(path: string): Promise<never> {
  redirect((await sentWithJs()) ? path : process.env.BASE_PATH + path);
}

/**
 * true when a Server Action was called by the page JavaScript, false for a normal form POST
 * (JavaScript off or not loaded yet).
 */
export async function sentWithJs() {
  return (await headers()).has("next-action");
}
