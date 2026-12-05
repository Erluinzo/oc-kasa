"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { PlusIcon, RemoveIcon } from "@/components/Icons";
import { MAX_TAG, MAX_TAGS, TAGS } from "./fields";
import styles from "./add.module.css";

/**
 * "Catégories" card: a click on a tag chooses it (red), a second click removes it.
 * The user can also write new tags (up to MAX_TAGS); the chosen tags are sent with the form ("tags" fields).
 * @param saved tags sent before a server error, chosen again
 */
export default function Categories({ saved = [] }: { saved?: string[] }) {
  const [chosen, setChosen] = useState(() => saved.filter((tag) => TAGS.includes(tag)));
  const [custom, setCustom] = useState(() => saved.filter((tag) => !TAGS.includes(tag)));
  const [text, setText] = useState("");
  //read aloud by screen readers after each add or remove
  const [message, setMessage] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const full = custom.length >= MAX_TAGS;

  //the same text twice would not be read again: a no-break space at the end makes it a change
  function say(sentence: string) {
    setMessage(message === sentence ? `${sentence}\u00a0` : sentence);
  }

  function toggle(tag: string) {
    setChosen(chosen.includes(tag) ? chosen.filter((t) => t !== tag) : [...chosen, tag]);
  }

  function add() {
    //"  vue  sur mer " → "vue sur mer"
    const tag = text.trim().replace(/\s+/g, " ");
    //a tag already in the list (even with other capitals) is chosen, not added twice
    const same = (t: string) => t.toLowerCase() === tag.toLowerCase();
    const known = TAGS.find(same);
    //list full: the text stays in the field, the button below says why
    if (tag && !known && !custom.some(same) && full) return say(`${MAX_TAGS} catégories personnalisées au maximum`);
    setText("");
    if (!tag) return;
    const name = known ?? custom.find(same) ?? tag;
    if (known ? chosen.includes(known) : custom.some(same)) return say(`Catégorie déjà choisie : ${name}`);
    if (known) setChosen([...chosen, known]);
    else setCustom([...custom, tag]);
    say(`Catégorie ajoutée : ${name}`);
  }

  function remove(tag: string) {
    setCustom(custom.filter((t) => t !== tag));
    say(`Catégorie retirée : ${tag}`);
    //the removed button had the focus: give it to the field, not to the page
    field.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    //Enter adds the tag instead of sending the form.
    //isComposing: Enter also confirms a word typed with an input method (Chinese, Japanese…)
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      add();
    }
  }

  return (
    <div className={`${styles.card} ${styles.big} ${styles.categories}`}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Catégories (facultatif)</legend>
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
          Ajouter une catégorie personnalisée (facultatif)
        </label>
        <div className={styles.row}>
          <input
            ref={field}
            id="new-tag"
            className={styles.input}
            placeholder="Nouveau tag"
            maxLength={MAX_TAG}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
          />
          {/*mouse shortcut of "+Ajouter un tag" below, which is the button for the keyboard and screen readers*/}
          <button type="button" className={styles.plus} tabIndex={-1} aria-hidden="true" onClick={add}>
            {/*text for the page checkers (an empty button is an error), even if hidden*/}
            <span className="sr-only">Ajouter le tag</span>
            <PlusIcon />
          </button>
        </div>
        <button
          type="button"
          className={styles.more}
          //like "+Ajouter une image" (Photos.tsx) when its list is full
          aria-disabled={full}
          onClick={add}
        >
          {full ? `${MAX_TAGS} catégories personnalisées au maximum` : "+Ajouter un tag"}
        </button>
      </div>
      <p className="sr-only" role="status">
        {message}
      </p>
    </div>
  );
}
