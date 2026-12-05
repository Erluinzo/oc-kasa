"use server";

import { register } from "@/lib/api";
import { actionRedirect, safeNext, text } from "@/lib/forms";
import { MAX_EMAIL, MAX_NAME, MIN_PASSWORD } from "@/lib/limits";
import { saveToken } from "@/lib/session";

type SignUpState = {
  error: string;
  emailTaken: boolean;
  lastName: string;
  firstName: string;
  email: string;
} | null;

/**
 * Sign-up form action, run on the Next server. Checks the fields again (the browser
 * checks can be skipped), creates the account with the API, then logs the user in.
 * Then goes to the "next" page sent by the form (the page that asked for login), or home.
 * @returns an error message and the typed values (to show them again) when it fails
 */
export async function signUp(_state: SignUpState, formData: FormData): Promise<SignUpState> {
  const lastName = text(formData, "lastName");
  const firstName = text(formData, "firstName");
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const values = { lastName, firstName, email, emailTaken: false };

  //same rules as the form fields (required, max 50 letters, email with "@" and 254 letters at
  //most, password 8+). Login has no minimum: older accounts with 6 letters still work
  const nameOk = lastName && firstName && lastName.length <= MAX_NAME && firstName.length <= MAX_NAME;
  const emailOk = email.includes("@") && email.length <= MAX_EMAIL;
  if (!nameOk || !emailOk || password.length < MIN_PASSWORD || !formData.get("terms")) {
    return {
      ...values,
      error: `Vérifiez les champs : tous sont obligatoires, et le mot de passe doit avoir au moins ${MIN_PASSWORD} caractères.`,
    };
  }

  let token: string | null;
  try {
    token = await register(`${firstName} ${lastName}`, email, password);
  } catch (err) {
    console.log(err);
    return { ...values, error: "L’inscription est impossible pour le moment. Réessayez dans un instant." };
  }
  if (!token) {
    return { ...values, emailTaken: true, error: "Un compte existe déjà avec cette adresse email." };
  }
  await saveToken(token);
  return actionRedirect(safeNext(formData.get("next")));
}
