import type { MetadataRoute } from "next";
import { getProperties } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

/**
 * /sitemap.xml: the public pages for search engines, one per property.
 * Private pages (messages, favorites, login) are not in it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getProperties();
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/a-propos` },
    ...properties.map((property) => ({ url: `${SITE_URL}/logement/${property.slug}` })),
  ];
}
