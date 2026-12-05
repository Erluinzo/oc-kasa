import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BackLink from "@/components/BackLink";
import { expiredPath, loginPath } from "@/lib/forms";
import { getCurrentUser, getToken } from "@/lib/session";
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
  const here = "/ajouter-logement";
  if (!(await getToken())) redirect(loginPath(here));
  //the token has the name from the day of login, the account has the current one.
  //null: the API refused the token (too old) or the account is deleted: log in again
  const user = await getCurrentUser();
  if (!user) redirect(expiredPath(here));

  return (
    <main className={styles.main}>
      <BackLink href="/">
        Retour<span className={styles.long}>&nbsp;aux annonces</span>
      </BackLink>
      <AddPropertyForm hostName={user.name} />
    </main>
  );
}
