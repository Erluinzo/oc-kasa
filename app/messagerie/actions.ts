"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { sendMessage } from "@/lib/api";
import { actionRedirect, loginPath, sentWithJs, text } from "@/lib/forms";
import { MAX_MESSAGE } from "@/lib/limits";
import { getLogin, logInAgain } from "@/lib/session";

type SendState = { error: string; content: string } | null;

/**
 * Message form action, run on the Next server: sends the message with the user's token,
 * then loads the conversation again so the new message shows (without JavaScript: opens it again).
 * @returns an error message and the text (to show it again) when it fails, else null
 */
export async function send(_state: SendState, formData: FormData): Promise<SendState> {
  const to = Number(formData.get("to"));
  const content = text(formData, "content");
  //same rules as the API: 1 to 2000 characters
  if (!Number.isInteger(to) || to < 1 || !content || content.length > MAX_MESSAGE) {
    return { error: `Écrivez un message de 1 à ${MAX_MESSAGE} caractères.`, content };
  }
  const here = `/messagerie?avec=${to}`;
  const login = await getLogin();
  if (!login) return actionRedirect(loginPath(here));
  //the API refuses it too, but its answer would end in "Réessayez", which would not help
  if (to === login.id) return { error: "Vous ne pouvez pas vous écrire à vous-même.", content };

  let sent;
  try {
    sent = await sendMessage(login.token, to, content);
  } catch (err) {
    //unknown user: let notFound() through, it shows the 404 page
    unstable_rethrow(err);
    console.log(err);
    return { error: "Le message n’a pas pu être envoyé. Réessayez dans un instant.", content };
  }
  //null: the token is too old, log in again
  if (!sent) return logInAgain(here);
  revalidatePath("/messagerie");
  //without JavaScript the browser sent a normal POST: open the page again with a GET, so a
  //reload does not send the message twice. With JavaScript the page updates by itself
  if (!(await sentWithJs())) return actionRedirect(here);
  return null;
}
