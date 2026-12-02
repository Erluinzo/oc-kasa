import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import button from "@/components/Button.module.css";
import { getUser } from "@/lib/api";
import { getToken, readToken } from "@/lib/session";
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
  const token = await getToken();
  if (!token) redirect("/connexion?next=/ajouter-logement");
  //the name inside the token is the one of the login day: the account has the last one
  const user = await getUser(token, readToken(token).id);
  if (!user) redirect("/connexion?next=/ajouter-logement");

  return (
    <main className={styles.main}>
      <Link href="/" className={`${button.back} ${styles.back}`}>
        <BackIcon />
        Retour<span className={styles.long}>&nbsp;aux annonces</span>
      </Link>
      <AddPropertyForm hostName={user.name} />
    </main>
  );
}
