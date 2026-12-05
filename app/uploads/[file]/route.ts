import { getUpload } from "@/lib/api";
import { IMAGE_TYPES } from "@/lib/images";

/**
 * Serves an image added with the form ("/uploads/<file>"). The API keeps it, but the API
 * is not public online: the Next server gets it and sends it on.
 */
export async function GET(_request: Request, { params }: RouteContext<"/uploads/[file]">) {
  const { file } = await params;
  //only names the API gives ("1764612345-a1b2c3d4.jpg"; ".jpeg" from older uploads): no API call
  //for other names, no ".." path
  if (!/^[\w-]+\.(jpe?g|png|webp|avif|gif)$/.test(file)) {
    return new Response("Image introuvable", { status: 404 });
  }
  const download = new AbortController();
  //10 s for the API to start answering, like the other API calls (not for the whole image)
  const timer = setTimeout(() => download.abort(), 10_000);
  let res: Response;
  try {
    res = await getUpload(file, download.signal);
  } catch (err) {
    //the API does not answer: the image is missing for now
    console.log(err);
    return new Response("Image introuvable", { status: 502 });
  } finally {
    clearTimeout(timer);
  }
  const type = res.headers.get("Content-Type") ?? "";
  if (!res.ok || !IMAGE_TYPES.includes(type)) {
    //the API answer is not read: stop it, or it stays open. Not res.body.cancel(): Next keeps
    //a copy of the answer, so the cancel would wait for that copy forever
    download.abort();
    return new Response("Image introuvable", { status: 404 });
  }
  return new Response(res.body, {
    headers: {
      "Content-Type": type,
      //a file name is never used twice: the browser can keep the image
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
