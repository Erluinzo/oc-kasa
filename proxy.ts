import { NextResponse, type NextRequest } from "next/server";

//1 MB: enough for every form except the add property form (see config below)
const MAX_BODY = 1024 * 1024;

/**
 * Runs before each request (Next 16 name of the middleware). Next reads a whole form (Server
 * Action) in memory before the action can check the user, even for the forms open to everybody
 * (login, sign-up): a POST over 1 MB is refused here (413). Next keeps at most 1 MB of each
 * POST that comes here (proxyClientMaxBodySize in next.config.ts).
 * A POST with no Content-Length (body sent in pieces, size known only at the end) counts as too
 * big: online nginx always gives the size, so only a hand-made request has none.
 */
export function proxy(request: NextRequest) {
  if (request.method !== "POST") return NextResponse.next();
  const size = request.headers.get("content-length");
  if (size !== null && Number(size) <= MAX_BODY) return NextResponse.next();
  return new NextResponse("Formulaire trop lourd", { status: 413 });
}

export const config = {
  //every page and route, so no address can skip the check (a Server Action can be sent to any
  //page address, even "/logement/x.png"), but not:
  //- the files made by the build ("/_next/static/...") and the resized images ("/_next/image")
  //- the add property page ("/ajouter-logement" only): its form holds the photos (up to 50 MB in
  //all, lib/images.ts), so next.config.ts lets its Server Action read up to 60 MB, BEFORE it
  //checks the login. The real limit for this page must be set in front of the site (nginx
  //client_max_body_size)
  //"/" alone too: in a sub-folder the home page is "/kasa", which the second line misses
  matcher: ["/", "/((?!_next/static/|_next/image$|ajouter-logement$).*)"],
};
