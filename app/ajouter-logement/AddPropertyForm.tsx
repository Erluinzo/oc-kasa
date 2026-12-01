import button from "@/components/Button.module.css";
import Categories from "./Categories";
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
 */
export default function AddPropertyForm() {
  return (
    <form className={styles.form}>
      <div className={styles.top}>
        <h1 className={styles.title}>Ajouter une propriété</h1>
        <button type="submit" className={`${button.button} ${styles.submit}`}>
          Ajouter
        </button>
      </div>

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
