import PropertyCard, { type CardProperty } from "./PropertyCard";
import styles from "./PropertyList.module.css";

/**
 * Grid of property cards: as many 355px columns as fit the screen (3 on a large screen, 1 on a phone).
 * @param eager the list is at the top of the page: the first row of photos loads at once
 */
export default function PropertyList({ properties, eager }: { properties: CardProperty[]; eager?: boolean }) {
  return (
    <ul className={styles.list}>
      {properties.map((property, index) => (
        <PropertyCard key={property.id} property={property} eager={eager && index < 3} />
      ))}
    </ul>
  );
}

/**
 * Grey cards shown while the properties load. Same size as the real cards,
 * so nothing moves when they arrive.
 * The hidden text "Chargement des logements…" is for screen readers that read the page while it
 * loads. It comes already written, so most screen readers do not say it by themselves
 * (role="status" makes them say a change of the text, not the first text).
 */
export function PropertyListSkeleton() {
  return (
    <div>
      <p className="sr-only" role="status">
        Chargement des logements…
      </p>
      <ul className={styles.list} aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <li key={n} className={styles.skeleton} />
        ))}
      </ul>
    </div>
  );
}
