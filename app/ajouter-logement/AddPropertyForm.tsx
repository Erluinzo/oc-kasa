"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import button from "@/components/Button.module.css";
import { MAX_FORM_SIZE } from "@/lib/images";
import { addProperty } from "./actions";
import Categories from "./Categories";
import ImageField from "./ImageField";
import Photos from "./Photos";
import styles from "./add.module.css";

//Figma order: the first 12 in the left column, the next 12 in the right one
const EQUIPMENTS = [
  "Micro-Ondes",
  "Douche italienne",
  "Frigo",
  "WIFI",
  "Parking",
  "Sèche Cheveux",
  "Machine à laver",
  "Cuisine équipée",
  "Télévision",
  "Chambre Séparée",
  "Climatisation",
  "Frigo Américain",
  "Clic-clac",
  "Four",
  "Rangements",
  "Lit",
  "Bouilloire",
  "SDB",
  "Toilettes sèches",
  "Cintres",
  "Baie vitrée",
  "Hotte",
  "Baignoire",
  "Vue Parc",
];

/**
 * Form to add a property: title and "Ajouter" button, then one white card per group of fields.
 * @param hostName name of the logged-in user: the host is the user who adds the property
 */
export default function AddPropertyForm({ hostName }: { hostName: string }) {
  const [error, action, pending] = useActionState(async (state: string | null, formData: FormData) => {
    //checked here first: the Next server refuses a too big form before the action can answer
    const size = formData.getAll("cover").concat(formData.getAll("pictures"), formData.getAll("hostPicture"))
      .reduce((total, value) => total + (value instanceof File ? value.size : 0), 0);
    if (size > MAX_FORM_SIZE) return "Les images sont trop lourdes : 50 Mo au maximum en tout.";
    return addProperty(state, formData);
  }, null);

  //sent by hand: with <form action>, React empties every field after sending, even after an error
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} aria-describedby={error ? "add-error" : undefined}>
      <div className={styles.top}>
        <h1 className={styles.title}>Ajouter une propriété</h1>
        <button type="submit" className={`${button.button} ${styles.submit}`} disabled={pending}>
          {pending ? "Envoi…" : "Ajouter"}
        </button>
      </div>
      {error && (
        <p id="add-error" className={styles.error} role="alert">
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
              maxLength={100}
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
              maxLength={2000}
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
              autoComplete="postal-code"
              pattern="[0-9]{5}"
              maxLength={5}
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
              autoComplete="address-level2"
              maxLength={100}
              required
            />
          </div>
          {/* not in Figma: without a price the API puts 80 € */}
          <div className={styles.field}>
            <label htmlFor="price" className={styles.label}>
              Prix par nuit (€)
            </label>
            <input id="price" name="price" type="number" className={styles.input} min={1} max={10000} step={1} required />
          </div>
        </div>

        <div className={styles.side}>
          <Photos />
          {/* the host is the logged-in user: so "Contacter l’hôte" reaches the right person */}
          <div className={styles.card}>
            <div className={styles.field}>
              <label htmlFor="host-name" className={styles.label}>
                Nom de l’hôte
              </label>
              <input
                id="host-name"
                name="hostName"
                className={styles.input}
                defaultValue={hostName}
                autoComplete="name"
                maxLength={50}
                required
              />
            </div>
            <ImageField name="hostPicture" label="Photo de profil" />
          </div>
        </div>

        <div className={`${styles.card} ${styles.big} ${styles.equipments}`}>
          <fieldset className={styles.group}>
            <legend className={styles.legend}>Équipements</legend>
            <div className={styles.checks}>
              {EQUIPMENTS.map((name) => (
                <label key={name} className={styles.check}>
                  <input type="checkbox" name="equipments" value={name} />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <Categories />
      </div>
    </form>
  );
}
