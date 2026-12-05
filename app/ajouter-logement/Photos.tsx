"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MAX_PICTURES } from "./fields";
import ImageField from "./ImageField";
import styles from "./add.module.css";

/**
 * Photos card: the cover, then the photos of the property ("+Ajouter une image" adds a row,
 * up to MAX_PICTURES rows, and moves the focus to it).
 */
export default function Photos() {
  const [count, setCount] = useState(1);
  const full = count >= MAX_PICTURES;
  const list = useRef<HTMLDivElement>(null);

  function addRow() {
    if (full) return;
    //the new row is shown at once, so it can get the focus: screen reader users hear it appeared
    flushSync(() => setCount(count + 1));
    const rows = list.current?.querySelectorAll<HTMLInputElement>('input[name="pictures"]');
    rows?.[rows.length - 1].focus();
  }

  return (
    <div className={styles.card}>
      <ImageField name="cover" label="Image de couverture" required />
      <div ref={list} className={styles.field}>
        {Array.from({ length: count }, (_, i) => (
          <ImageField
            key={i}
            name="pictures"
            label={i === 0 ? "Image du logement (facultatif)" : `Image du logement ${i + 1} (facultatif)`}
            showLabel={i === 0}
          />
        ))}
        <button
          type="button"
          className={styles.more}
          //aria-disabled, not disabled: the button keeps the focus and says why it does nothing
          aria-disabled={full}
          onClick={addRow}
        >
          {full ? `${MAX_PICTURES} images au maximum` : "+Ajouter une image"}
        </button>
      </div>
    </div>
  );
}
