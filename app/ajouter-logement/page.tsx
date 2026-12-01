import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import button from "@/components/Button.module.css";
import { getToken } from "@/lib/session";
import AddPropertyForm from "./AddPropertyForm";
import styles from "./add.module.css";

export const metadata: Metadata = {
  title: "Ajouter un logement | Kasa",
  description: "Mettez votre logement en location sur Kasa : photos, description, équipements et catégories.",
};

/**
 * Add property page (Figma "Page Ajout propriété"). Logged-in users only.
 */
export default async function AddPropertyPage() {
  if (!(await getToken())) redirect("/connexion?next=/ajouter-logement");

  return (
    <main className={styles.main}>
      <Link href="/" className={`${button.back} ${styles.back}`}>
        <BackIcon />
        Retour<span className={styles.long}>&nbsp;aux annonces</span>
      </Link>
      <AddPropertyForm />
    </main>
  );
}
