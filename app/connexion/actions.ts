"use server";

import { login } from "@/lib/api";
import { actionRedirect, safeNext, text } from "@/lib/forms";
import { saveToken } from "@/lib/session";

type LoginState = { error: string; email: string; wrong: boolean } | null;

/**
 * Login form action, run on the Next server. Checks the email and password with the API,
 * then keeps the token in an httpOnly cookie (see saveToken).
 * Then goes to the "next" page sent by the form, or to the home page.
 * @returns when the login fails: an error message, the email (to show it again) and wrong
 * (true: the email or the password is wrong, false: a server problem)
 */
export async function logIn(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  let token: string | null;
  try {
    token = await login(email, password);
  } catch (err) {
    console.log(err);
    return { error: "La connexion est impossible pour le moment. Réessayez dans un instant.", email, wrong: false };
  }
  if (!token) {
    return { error: "Adresse email ou mot de passe incorrect.", email, wrong: true };
  }
  await saveToken(token);
  //back to the page that asked for login ("/messagerie"), only inside this site
  return actionRedirect(safeNext(formData.get("next")));
}
