import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FavoritesProvider } from "@/components/Favorites";
import { SITE_DESCRIPTION, SITE_URL, openGraph } from "@/lib/site";
import "./globals.css";

//next/font downloads Inter at build time and serves it from our own site
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Kasa",
  description: SITE_DESCRIPTION,
  //base of the complete links that Next writes in the meta tags
  metadataBase: new URL(SITE_URL),
  //no description here: Next then uses the description of each page for its preview
  openGraph,
};

/**
 * Frame of all the pages: header, footer, and the favorites that every page can use.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>
        <FavoritesProvider>
          <Header />
          {children}
          <Footer />
        </FavoritesProvider>
      </body>
    </html>
  );
}
