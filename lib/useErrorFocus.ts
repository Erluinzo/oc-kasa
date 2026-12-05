import { useEffect, useRef } from "react";

/**
 * Form hook: gives the focus to the error text when an error shows. The send button is disabled
 * while sending, so it loses the focus; on the error text (tabIndex={-1}) the error is read at
 * once by screen readers. The login, sign-up and message forms also link it to their fields
 * with aria-describedby; the add form does not (its error can be about any field).
 * Without JavaScript the error text has autoFocus (React gives a <p> the focus only that way,
 * in the page made by the server): an error already there at the start is not focused again here.
 * @param error the error shown now: hide it while sending, so the same error again is a change
 * @returns the ref to put on the error text
 */
export function useErrorFocus(error: string | null) {
  const errorText = useRef<HTMLParagraphElement>(null);
  //true once the form was seen without error: later errors come from this page
  const ready = useRef(false);
  useEffect(() => {
    if (!error) ready.current = true;
    else if (ready.current) errorText.current?.focus();
  }, [error]);
  return errorText;
}
