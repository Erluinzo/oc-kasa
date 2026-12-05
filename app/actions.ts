"use server";

import { actionRedirect } from "@/lib/forms";
import { deleteToken } from "@/lib/session";

/**
 * Logout button action (menu): forgets the login token and goes back to the home page.
 */
export async function logOut() {
  await deleteToken();
  return actionRedirect("/");
}
