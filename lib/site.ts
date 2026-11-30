/**
 * Full public address of the site, with its sub-folder ("https://nx-lab.com/kasa").
 * Needed where a link must be complete: sitemap, search engines, social networks.
 * SITE_URL is given at build time (see next.config.ts).
 */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000") + (process.env.BASE_PATH ?? "");

//shared by the pages that set their own preview for social networks
export const openGraph = { siteName: "Kasa", locale: "fr_FR", type: "website" } as const;
