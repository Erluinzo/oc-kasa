"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { PlusIcon } from "@/components/Icons";
import { IMAGE_TYPES, MAX_IMAGE_SIZE, megabytes } from "@/lib/images";
import styles from "./add.module.css";

/**
 * Image choice of the form (Figma: white box + red "+" button).
 * A click anywhere on the field opens the file choice, then the box shows a small
 * preview of the image and the file name. A file of a wrong type or size is refused at once,
 * with a message under the field.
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
  const [file, setFile] = useState<{ name: string; preview: string | null } | null>(null);
  const [error, setError] = useState("");
  const errorId = useId();

  //the preview address keeps the image in memory: free it when the image changes or the field goes away
  useEffect(() => () => {
    if (file?.preview) URL.revokeObjectURL(file.preview);
  }, [file]);

  function onChange(input: HTMLInputElement) {
    const picked = input.files?.[0];
    //a wrong file: the browser does not send the form and shows this message on the field
    const ok = !picked || (IMAGE_TYPES.includes(picked.type) && picked.size <= MAX_IMAGE_SIZE);
    const message = ok ? "" : `Format JPEG, PNG, WebP, AVIF ou GIF, ${megabytes(MAX_IMAGE_SIZE)} au maximum.`;
    input.setCustomValidity(message);
    setError(message);
    if (!picked) return setFile(null);
    //a file of another type (the file choice can show all files) gets no preview
    const preview = IMAGE_TYPES.includes(picked.type) ? URL.createObjectURL(picked) : null;
    setFile({ name: picked.name, preview });
  }

  return (
    <div className={styles.field}>
      {/*one label around everything: a click on the text or on the box opens the file choice*/}
      <label className={styles.field}>
        <span className={showLabel ? styles.label : "sr-only"}>{label}</span>
        <span className={`${styles.row} ${styles.pick}`}>
          <input
            type="file"
            name={name}
            accept={IMAGE_TYPES.join(",")}
            required={required}
            aria-describedby={error ? errorId : undefined}
            className="sr-only"
            onChange={(event) => onChange(event.target)}
          />
          <span className={`${styles.input} ${styles.file}`}>
            {/*decorative: the file name is written next to it*/}
            {file?.preview && (
              <Image src={file.preview} alt="" width={28} height={28} unoptimized className={styles.preview} />
            )}
            {file?.name}
          </span>
          <span className={styles.plus}>
            <PlusIcon />
          </span>
        </span>
      </label>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
