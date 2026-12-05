"use client";

import { useActionState } from "react";
import Link from "next/link";
import button from "@/components/Button.module.css";
import { MAX_EMAIL } from "@/lib/limits";
import { useErrorFocus } from "@/lib/useErrorFocus";
import { logIn } from "./actions";
import styles from "../account.module.css";

/**
 * Email + password form. The check is done on the server (logIn action);
 * the error gets the focus (read aloud by screen readers) and is linked to the fields.
 * @param next page to open after login, also given to the sign-up link
 */
export default function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(logIn, null);
  //the fields are wrong only when the API refused them, not when the server failed
  const invalid = state?.wrong || undefined;
  //hidden while sending: shown again after each try, so the same error is read again
  const showError = state !== null && !pending;
  const describedBy = showError ? "login-error" : undefined;
  const error = useErrorFocus(showError ? state.error : null);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="next" value={next ?? ""} />
      <div className={styles.fields}>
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
            //React empties the form after sending it: the email typed comes back from the action
            defaultValue={state?.email}
            aria-invalid={invalid}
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
            autoComplete="current-password"
            required
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={styles.input}
          />
        </div>
        {showError && (
          <p id="login-error" tabIndex={-1} ref={error} autoFocus className={styles.error}>
            {state.error}
          </p>
        )}
      </div>
      <div className={styles.actions}>
        <button type="submit" className={`${button.button} ${styles.submit}`} disabled={pending}>
          {pending ? "Connexion…" : "Se connecter"}
        </button>
        {/*the sign-up also goes back to the page that asked for login*/}
        <Link href={next ? `/inscription?next=${encodeURIComponent(next)}` : "/inscription"} className={styles.switch}>
          Pas encore de compte ? Inscrivez-vous
        </Link>
      </div>
    </form>
  );
}
