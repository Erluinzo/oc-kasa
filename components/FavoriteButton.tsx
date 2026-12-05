"use client";

import { useFavorites } from "./Favorites";
import { HeartFullIcon } from "./Icons";
import styles from "./PropertyCard.module.css";

/**
 * Heart on a property card: adds the property to the favorites, or removes it.
 * Figma: grey button with a grey heart, red button with a white heart when it is a favorite.
 * The name stays the same, aria-pressed tells if it is a favorite ("enfoncé" for screen readers).
 */
export default function FavoriteButton({ id, title }: { id: string; title: string }) {
  const { favorites, toggleFavorite } = useFavorites();
  const favorite = favorites.includes(id);

  return (
    <button
      type="button"
      className={styles.heart}
      aria-label={`Favori : ${title}`}
      aria-pressed={favorite}
      onClick={() => toggleFavorite(id)}
    >
      <HeartFullIcon />
    </button>
  );
}
