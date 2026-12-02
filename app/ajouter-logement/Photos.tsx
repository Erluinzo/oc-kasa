"use client";

import { useState } from "react";
import ImageField from "./ImageField";
import styles from "./add.module.css";

/**
 * Photos card: the cover, then the photos of the property ("+Ajouter une image" adds a row).
 */
export default function Photos() {
  const [count, setCount] = useState(1);

  return (
    <div className={styles.card}>
      <ImageField name="cover" label="Image de couverture" required />
      <div className={styles.field}>
        {Array.from({ length: count }, (_, i) => (
          <ImageField
            key={i}
            name="pictures"
            label={i === 0 ? "Image du logement" : `Image du logement ${i + 1}`}
            showLabel={i === 0}
          />
        ))}
        <button type="button" className={styles.more} onClick={() => setCount(count + 1)}>
          +Ajouter une image
        </button>
      </div>
    </div>
  );
}
