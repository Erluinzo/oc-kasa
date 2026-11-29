"use client";

import Link from "next/link";
import { useFavorites } from "@/components/Favorites";
import PropertyList from "@/components/PropertyList";
import button from "@/components/Button.module.css";
import type { Property } from "@/lib/api";
import styles from "./favorites.module.css";

/**
 * Cards of the favorite properties only. A removed heart takes the card away at once.
 */
export default function FavoriteList({ properties }: { properties: Property[] }) {
  const { favorites, loaded } = useFavorites();
  //the server can't read the favorites: show nothing (not "no favorite") until the browser has read them
  if (!loaded) return null;

  const list = properties.filter((property) => favorites.includes(property.id));
  if (list.length === 0) {
    return (
      <div className={styles.empty}>
        <p>Vous n’avez pas encore de favori. Cliquez sur le cœur d’un logement pour le retrouver ici.</p>
        <Link href="/#logements" className={button.button}>
          Voir les logements
        </Link>
      </div>
    );
  }
  return <PropertyList properties={list} eager />;
}
