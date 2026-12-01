"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { PlusIcon, RemoveIcon } from "@/components/Icons";
import styles from "./add.module.css";

//Figma shows these, some of them twice: each one is kept once
const TAGS = ["Parc", "Night Life", "Culture", "Nature", "Touristique", "Vue sur mer", "Pour les couples", "Famille", "Forêt"];

/**
 * "Catégories" card: a click on a tag chooses it (red), a second click removes it.
 * The user can also write a new tag; the chosen tags are sent with the form ("tags" fields).
 */
export default function Categories() {
  const [chosen, setChosen] = useState<string[]>([]);
  const [custom, setCustom] = useState<string[]>([]);
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);

  function toggle(tag: string) {
    setChosen(chosen.includes(tag) ? chosen.filter((t) => t !== tag) : [...chosen, tag]);
  }

  function add() {
    //"  vue  sur mer " → "vue sur mer"
    const tag = text.trim().replace(/\s+/g, " ");
    setText("");
    if (!tag) return;
    //a tag already in the list (even with other capitals) is chosen, not added twice
    const same = (t: string) => t.toLowerCase() === tag.toLowerCase();
    const known = TAGS.find(same);
    if (known) {
      if (!chosen.includes(known)) setChosen([...chosen, known]);
    } else if (!custom.some(same)) {
      setCustom([...custom, tag]);
    }
  }

  function remove(tag: string) {
    setCustom(custom.filter((t) => t !== tag));
    //the removed button had the focus: give it to the field, not to the page
    field.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    //Enter adds the tag instead of sending the form (not while typing an accent with a keyboard tool)
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      add();
    }
  }

  return (
    <div className={`${styles.card} ${styles.big} ${styles.categories}`}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Catégories</legend>
        <div className={styles.tags}>
          {TAGS.map((tag) => (
            <button key={tag} type="button" className={styles.tag} aria-pressed={chosen.includes(tag)} onClick={() => toggle(tag)}>
              {tag}
            </button>
          ))}
          {custom.map((tag) => (
            <button key={tag} type="button" className={`${styles.tag} ${styles.custom}`} onClick={() => remove(tag)}>
              {tag}
              <span className="sr-only">, retirer</span>
              <RemoveIcon />
            </button>
          ))}
        </div>
      </fieldset>
      {[...chosen, ...custom].map((tag) => (
        <input key={tag} type="hidden" name="tags" value={tag} />
      ))}

      <div className={styles.field}>
        <label htmlFor="new-tag" className={styles.label}>
          Ajouter une catégorie personnalisée
        </label>
        <div className={styles.row}>
          <input
            ref={field}
            id="new-tag"
            className={styles.input}
            placeholder="Nouveau tag"
            maxLength={30}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
          />
          {/* mouse shortcut of "+Ajouter un tag" below, which is the button for the keyboard and screen readers */}
          <button type="button" className={styles.plus} tabIndex={-1} aria-hidden="true" onClick={add}>
            <PlusIcon />
          </button>
        </div>
        <button type="button" className={styles.more} onClick={add}>
          +Ajouter un tag
        </button>
      </div>
    </div>
  );
}
