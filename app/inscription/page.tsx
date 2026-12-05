import type { Metadata } from "next";
import { leaveIfLoggedIn } from "@/lib/session";
import { SITE_URL } from "@/lib/site";
import SignUpForm from "./SignUpForm";
import styles from "../account.module.css";

export const metadata: Metadata = {
  title: "Inscription | Kasa",
  description: "Créez votre compte Kasa pour réserver des logements uniques et échanger avec les hôtes.",
  //"?next=..." variants are the same page for search engines
  alternates: { canonical: `${SITE_URL}/inscription` },
};

/**
 * Sign-up page (Figma "Sign In"): same white card as the login page.
 * "?next=/messagerie": page to open after sign-up, sent on by the login page.
 * A user already logged in goes there at once.
 */
export default async function SignUpPage({ searchParams }: PageProps<"/inscription">) {
  const { next } = await searchParams;
  await leaveIfLoggedIn(next);
  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <div className={styles.intro}>
          <h1 className={styles.title}>
            Rejoignez la <br className={styles.break} />
            communauté Kasa
          </h1>
          <p className={`${styles.text} ${styles.wide}`}>
            Créez votre compte et commencez à voyager autrement : réservez des logements uniques,
            découvrez de nouvelles destinations et partagez vos propres lieux avec d’autres voyageurs.
          </p>
        </div>
        <SignUpForm next={typeof next === "string" ? next : undefined} />
      </div>
    </main>
  );
}
