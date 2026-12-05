import type { Metadata } from "next";
import { getProperties } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import FavoriteList from "./FavoriteList";
import styles from "./favorites.module.css";

export const metadata: Metadata = {
  title: "Vos favoris | Kasa",
  description: "Les logements que vous avez aimés sur Kasa.",
  alternates: { canonical: `${SITE_URL}/favoris` },
};

/**
 * Favorites page (Figma "Page favoris"). The server loads all the properties,
 * the browser keeps only the favorite ones (their ids are in localStorage).
 */
export default async function FavoritesPage() {
  //only what the cards show: the whole properties (descriptions, hosts) would make the page heavier
  const properties = (await getProperties()).map(({ id, slug, title, cover, location, price_per_night }) => ({
    id,
    slug,
    title,
    cover,
    location,
    price_per_night,
  }));

  return (
    <main className={styles.main}>
      <div className={styles.intro}>
        <h1 className={styles.title}>Vos favoris</h1>
        <p>
          Retrouvez ici tous les logements que vous avez aimés. <br className={styles.break} />
          Prêts à réserver ? Un simple clic et votre prochain séjour est en route.
        </p>
      </div>
      <FavoriteList properties={properties} />
    </main>
  );
}
