"use client";

import { useActionState } from "react";
import Link from "next/link";
import button from "@/components/Button.module.css";
import { MAX_EMAIL, MAX_NAME, MIN_PASSWORD } from "@/lib/limits";
import { useErrorFocus } from "@/lib/useErrorFocus";
import { signUp } from "./actions";
import styles from "../account.module.css";

/**
 * Sign-up form (last name, first name, email, password, terms). The browser checks the
 * fields first, the server checks them again (signUp action); an error gets the focus (read aloud).
 * @param next page to open after sign-up, also given to the login link
 */
export default function SignUpForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signUp, null);
  //hidden while sending: shown again after each try, so the same error is read again
  const showError = state !== null && !pending;
  const describedBy = showError ? "signup-error" : undefined;
  const error = useErrorFocus(showError ? state.error : null);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="next" value={next ?? ""} />
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="lastName" className={styles.label}>
            Nom
          </label>
          <input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            required
            maxLength={MAX_NAME}
            //React empties the form after sending it: the values typed come back from the action
            defaultValue={state?.lastName}
            aria-describedby={describedBy}
            className={styles.input}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="firstName" className={styles.label}>
            Prénom
          </label>
          <input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            required
            maxLength={MAX_NAME}
            defaultValue={state?.firstName}
            aria-describedby={describedBy}
            className={styles.input}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>
            Adresse email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={MAX_EMAIL}
            required
            defaultValue={state?.email}
            aria-invalid={state?.emailTaken || undefined}
            aria-describedby={describedBy}
            className={styles.input}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="password" className={styles.label}>
            Mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD}
            aria-describedby={showError ? "password-hint signup-error" : "password-hint"}
            className={styles.input}
          />
          <p id="password-hint" className={styles.hint}>
            Au moins {MIN_PASSWORD} caractères
          </p>
        </div>
        <label className={styles.terms}>
          {/*the form could only be sent with the box checked: keep it checked after an error*/}
          <input type="checkbox" name="terms" required defaultChecked={state !== null} />
          J’accepte les conditions générales d’utilisation
        </label>
        {showError && (
          <p id="signup-error" tabIndex={-1} ref={error} autoFocus className={styles.error}>
            {state.error}
          </p>
        )}
      </div>
      <div className={styles.actions}>
        <button type="submit" className={`${button.button} ${styles.submit}`} disabled={pending}>
          {pending ? "Inscription…" : "S’inscrire"}
        </button>
        <Link href={next ? `/connexion?next=${encodeURIComponent(next)}` : "/connexion"} className={styles.switch}>
          Déjà membre ? Se connecter
        </Link>
      </div>
    </form>
  );
}
