import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { loginPath, safeNext } from "@/lib/forms";
import { deleteToken, getCurrentUser } from "@/lib/session";

/**
 * A page found that the API refuses the login token (too old) and sends the user here
 * ("?next=/messagerie"): the cookie is removed, so the menu no longer shows a logged-in user,
 * then the login page opens. A page cannot change cookies, this route can.
 */
export async function GET(request: NextRequest) {
  //only a refused token is removed: a link from another site cannot log the user out.
  //API down: the token may be good, it is kept
  try {
    if (!(await getCurrentUser())) await deleteToken();
  } catch (err) {
    console.log(err);
  }
  //a route answer gets no site folder from Next ("/kasa" online): it is added here
  redirect(process.env.BASE_PATH + loginPath(safeNext(request.nextUrl.searchParams.get("next"))));
}
