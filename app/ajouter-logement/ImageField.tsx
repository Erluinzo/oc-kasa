"use client";

import { useId, useState } from "react";
import { PlusIcon } from "@/components/Icons";
import { IMAGE_TYPES } from "@/lib/images";
import styles from "./add.module.css";

/**
 * Image choice of the form (Figma: white box + red "+" button).
 * A click anywhere on the row opens the file choice, then the box shows the file name.
 * @param showLabel false for the extra rows of a list: the label is only read by screen readers
 */
export default function ImageField({
  name,
  label,
  showLabel = true,
  required = false,
}: {
  name: string;
  label: string;
  showLabel?: boolean;
  required?: boolean;
}) {
  const [file, setFile] = useState("");
  const id = useId();

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={showLabel ? styles.label : "sr-only"}>
        {label}
      </label>
      {/* second label around the input: the whole row opens the file choice */}
      <label className={`${styles.row} ${styles.pick}`}>
        <input
          id={id}
          type="file"
          name={name}
          accept={IMAGE_TYPES.join(",")}
          required={required}
          className="sr-only"
          onChange={(event) => setFile(event.target.files?.[0]?.name ?? "")}
        />
        <span className={`${styles.input} ${styles.file}`}>{file}</span>
        <span className={styles.plus}>
          <PlusIcon />
        </span>
      </label>
    </div>
  );
}
