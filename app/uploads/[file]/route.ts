import { getUpload } from "@/lib/api";
import { IMAGE_TYPES } from "@/lib/images";

/**
 * Serves an image added with the form ("/uploads/<file>"). The API keeps it, but the API
 * is not public online: the Next server gets it and sends it on.
 */
export async function GET(_request: Request, { params }: RouteContext<"/uploads/[file]">) {
  const res = await getUpload((await params).file);
  const type = res.headers.get("Content-Type") ?? "";
  if (!res.ok || !IMAGE_TYPES.includes(type)) {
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
