"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import button from "@/components/Button.module.css";
import { MAX_FORM_SIZE, megabytes } from "@/lib/images";
import { useErrorFocus } from "@/lib/useErrorFocus";
import { addProperty } from "./actions";
import Categories from "./Categories";
import { EQUIPMENTS, MAX_DESCRIPTION, MAX_HOST_NAME, MAX_LOCATION, MAX_PRICE, MAX_TITLE } from "./fields";
import ImageField from "./ImageField";
import Photos from "./Photos";
import styles from "./add.module.css";

//at least one equipment: the browser shows this message on the first box and does not send the form
function checkEquipments(group: HTMLFieldSetElement | null) {
  const count = group?.querySelectorAll("input:checked").length;
  group?.querySelector("input")?.setCustomValidity(count === 0 ? "Choisissez au moins un équipement." : "");
}

/**
 * Form to add a property: title and "Ajouter" button, then one white card per group of fields.
 * @param hostName name of the logged-in user: the host is the user who adds the property
 */
export default function AddPropertyForm({ hostName }: { hostName: string }) {
  const [state, action, pending] = useActionState(addProperty, null);
  //checked in the browser: the Next server refuses a too big form before the action can answer
  const [tooBig, setTooBig] = useState(false);
  const equipments = useRef<HTMLFieldSetElement>(null);
  //hidden while sending: shown again after each try, so the same error is read again
  const error = pending
    ? null
    : tooBig
      ? `Les images sont trop lourdes : ${megabytes(MAX_FORM_SIZE)} au maximum en tout.`
      : (state?.error ?? null);
  const errorText = useErrorFocus(error);
  //typed values sent back after a server error (without JavaScript the fields are made again)
  const values = state?.values;

  //also at the start: after a reload or "back", the browser can give back the ticked boxes
  useEffect(() => checkEquipments(equipments.current), []);

  //with JavaScript the form is sent here: with only <form action>, React empties every field
  //after sending, even after an error. Without JavaScript, the browser sends it to the action
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const size = formData.getAll("cover").concat(formData.getAll("pictures"), formData.getAll("hostPicture"))
      .reduce((total, value) => total + (value instanceof File ? value.size : 0), 0);
    setTooBig(size > MAX_FORM_SIZE);
    if (size > MAX_FORM_SIZE) {
      //the same error a second time does not render again: the focus is given here
      errorText.current?.focus();
      return;
    }
    startTransition(() => action(formData));
  }

  return (
    <form action={action} onSubmit={onSubmit} className={styles.form}>
      <div className={styles.top}>
        <h1 className={styles.title}>Ajouter une propriété</h1>
        <button type="submit" className={`${button.button} ${styles.submit}`} disabled={pending}>
          {pending ? "Envoi…" : "Ajouter"}
        </button>
      </div>
      {error && (
        <p id="add-error" className={styles.error} tabIndex={-1} ref={errorText} autoFocus>
          {error}
        </p>
      )}

      <div className={styles.cards}>
        <div className={`${styles.card} ${styles.big} ${styles.infos}`}>
          <div className={styles.field}>
            <label htmlFor="title" className={styles.label}>
              Titre de la propriété
            </label>
            <input
              id="title"
              name="title"
              className={styles.input}
              placeholder="Ex : Appartement cosy au coeur de paris"
              maxLength={MAX_TITLE}
              defaultValue={values?.title}
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className={`${styles.input} ${styles.textarea}`}
              placeholder="Décrivez votre propriété en détail..."
              maxLength={MAX_DESCRIPTION}
              defaultValue={values?.description}
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="postal-code" className={styles.label}>
              Code postal
            </label>
            <input
              id="postal-code"
              name="postalCode"
              className={styles.input}
              inputMode="numeric"
              pattern="[0-9]{5}"
              //added to the browser message when the pattern is not followed
              title="5 chiffres"
              maxLength={5}
              defaultValue={values?.postalCode}
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="location" className={styles.label}>
              Localisation
            </label>
            <input
              id="location"
              name="location"
              className={styles.input}
              maxLength={MAX_LOCATION}
              defaultValue={values?.location}
              required
            />
          </div>
          {/*not in Figma: without a price the API puts 80 €*/}
          <div className={styles.field}>
            <label htmlFor="price" className={styles.label}>
              Prix par nuit (€)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              className={styles.input}
              min={1}
              max={MAX_PRICE}
              step={1}
              defaultValue={values?.price}
              required
            />
          </div>
        </div>

        <div className={styles.side}>
          <Photos />
          {/*the host is the logged-in user: so "Contacter l’hôte" reaches the right person*/}
          <div className={styles.card}>
            <div className={styles.field}>
              <label htmlFor="host-name" className={styles.label}>
                Nom de l’hôte
              </label>
              <input
                id="host-name"
                name="hostName"
                className={styles.input}
                defaultValue={values?.hostName ?? hostName}
                autoComplete="name"
                maxLength={MAX_HOST_NAME}
                required
              />
            </div>
            <ImageField name="hostPicture" label="Photo de profil (facultatif)" />
          </div>
        </div>

        <div className={`${styles.card} ${styles.big} ${styles.equipments}`}>
          <fieldset ref={equipments} className={styles.group} onChange={(event) => checkEquipments(event.currentTarget)}>
            <legend className={styles.legend}>Équipements (au moins un)</legend>
            <div className={styles.checks}>
              {EQUIPMENTS.map((name) => (
                <label key={name} className={styles.check}>
                  <input type="checkbox" name="equipments" value={name} defaultChecked={values?.equipments.includes(name)} />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <Categories saved={values?.tags} />
      </div>
    </form>
  );
}
