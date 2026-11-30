"use server";

import { redirect } from "next/navigation";
import { deleteToken } from "@/lib/session";

/**
 * Logout button action (menu): forgets the login token and goes back to the home page.
 */
export async function logOut() {
  await deleteToken();
  redirect("/");
}
