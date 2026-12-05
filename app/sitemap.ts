import type { MetadataRoute } from "next";
import { unstable_rethrow } from "next/navigation";
import { getProperties, type Property } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

/**
 * /sitemap.xml: the public pages for search engines, one per property.
 * Private pages (messages, favorites, login) are not in it.
 * When the API does not answer, only the fixed pages are given (not an error page).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let properties: Property[] = [];
  try {
    properties = await getProperties();
  } catch (err) {
    //let the Next errors through (at build time it marks this page as made on each request)
    unstable_rethrow(err);
    console.log(err);
  }
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/a-propos` },
    ...properties.map((property) => ({ url: `${SITE_URL}/logement/${property.slug}` })),
  ];
}
