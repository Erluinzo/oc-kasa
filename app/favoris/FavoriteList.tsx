"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useFavorites } from "@/components/Favorites";
import PropertyList from "@/components/PropertyList";
import button from "@/components/Button.module.css";
import type { CardProperty } from "@/components/PropertyCard";
import styles from "./favorites.module.css";

/**
 * Cards of the favorite properties only. A removed heart takes the card away at once;
 * the focus then goes to the next heart (or the previous one, or the empty-page link).
 */
export default function FavoriteList({ properties }: { properties: CardProperty[] }) {
  const { favorites, loaded } = useFavorites();
  const [message, setMessage] = useState("");
  const box = useRef<HTMLDivElement>(null);
  //place of the removed card in the list, until the focus is moved
  const removed = useRef<number | null>(null);
  const list = properties.filter((property) => favorites.includes(property.id));

  //the clicked heart goes away with its card: without this the focus would go back to the page start
  useEffect(() => {
    if (removed.current === null || !box.current) return;
    const hearts = box.current.querySelectorAll("button");
    const next = hearts[removed.current] ?? hearts[removed.current - 1] ?? box.current.querySelector("a");
    next?.focus();
    removed.current = null;
  }, [list.length]);

  //every heart of this page removes a favorite. Runs before the card goes away
  function onClick(event: MouseEvent) {
    const heart = (event.target as HTMLElement).closest("button");
    if (!heart || !box.current) return;
    removed.current = [...box.current.querySelectorAll("button")].indexOf(heart);
    const title = heart.closest("li")?.querySelector("h2")?.textContent;
    setMessage(`Logement retiré des favoris : ${title}`);
  }

  //the server can't read the favorites: show nothing (not "no favorite") until the browser has read them
  if (!loaded) return null;

  return (
    <div ref={box} onClick={onClick}>
      {/*read aloud by screen readers when a card is taken away*/}
      <p className="sr-only" role="status">
        {message}
      </p>
      {list.length === 0 ? (
        <div className={styles.empty}>
          <p>Vous n’avez pas encore de favori. Cliquez sur le cœur d’un logement pour le retrouver ici.</p>
          <Link href="/#logements" className={button.button}>
            Voir les logements
          </Link>
        </div>
      ) : (
        <PropertyList properties={list} eager />
      )}
    </div>
  );
}
