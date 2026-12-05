"use client";

import { useActionState, useEffect, useRef, type KeyboardEvent } from "react";
import { BackIcon } from "@/components/Icons";
import { MAX_MESSAGE } from "@/lib/limits";
import { useErrorFocus } from "@/lib/useErrorFocus";
import { send } from "./actions";
import styles from "./messages.module.css";

/**
 * Box to write a message, under the conversation with the user "to".
 * Enter sends the message, Shift + Enter goes to a new line.
 * On touch screens (no Shift key) Enter goes to a new line and the button sends.
 */
export default function MessageForm({ to }: { to: number }) {
  const [state, formAction, pending] = useActionState(send, null);
  const field = useRef<HTMLTextAreaElement>(null);
  const sending = useRef(false);
  //hidden while sending: shown again after each try, so the same error is read again
  const showError = state !== null && !pending;
  const error = useErrorFocus(showError ? state.error : null);

  //the button is disabled while sending, so it loses the focus: after a good sending it goes
  //back to the box, for the next message
  useEffect(() => {
    if (!pending && sending.current && !state) field.current?.focus();
    sending.current = pending;
  }, [pending, state]);

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    //isComposing: Enter also confirms a word typed with an input method (Chinese, Japanese…)
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    //already sending: a second Enter would send the message twice
    if (!pending) event.currentTarget.form?.requestSubmit();
  }

  return (
    <form action={formAction} className={styles.composer}>
      <input type="hidden" name="to" value={to} />
      <div className={styles.inputBox}>
        <label htmlFor="message" className="sr-only">
          Votre message
        </label>
        <textarea
          ref={field}
          id="message"
          name="content"
          placeholder="Envoyer un message"
          required
          maxLength={MAX_MESSAGE}
          //React empties the form after sending it: on error the text comes back from the action
          defaultValue={state?.content}
          onKeyDown={handleKey}
          aria-describedby={showError ? "message-error" : undefined}
          className={styles.field}
        />
        {/*Figma "send" icon = the back arrow turned up (CSS)*/}
        <button type="submit" className={styles.send} disabled={pending} aria-label="Envoyer le message">
          <BackIcon />
        </button>
      </div>
      {showError && (
        <p id="message-error" tabIndex={-1} ref={error} autoFocus className={styles.sendError}>
          {state.error}
        </p>
      )}
    </form>
  );
}
