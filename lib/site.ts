/**
 * Full public address of the site, with its sub-folder ("https://nx-lab.com/kasa").
 * Needed where a link must be complete: sitemap, search engines, social networks.
 * SITE_URL and BASE_PATH are written into the build (see next.config.ts, which also gives
 * the local default).
 */
export const SITE_URL = `${process.env.SITE_URL}${process.env.BASE_PATH}`;

//site description: meta description and share preview of the home page and of the pages
//that have no description of their own
export const SITE_DESCRIPTION = "Location d’appartements et de maisons entre particuliers.";

//shared by the pages that set their own preview for social networks
export const openGraph = { siteName: "Kasa", locale: "fr_FR", type: "website" } as const;
