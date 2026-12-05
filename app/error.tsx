"use client";

import { useEffect, useRef } from "react";
import button from "@/components/Button.module.css";
import styles from "./status.module.css";

/**
 * Shown when a page fails, for example when the API does not answer.
 * Same look as the 404 page. "Réessayer" loads the page again from the server.
 * Its own title (the page metadata may be missing), and noindex: the answer status stays 200.
 */
export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
  const title = useRef<HTMLTitleElement>(null);

  useEffect(() => {
    console.log(error);
    //the browser uses the first <title>. When the error comes in a part of the page sent later
    //(home list), Next adds the page title again in front of this one: it is put back first
    const putFirst = () => {
      if (title.current && document.querySelector("title") !== title.current) document.head.prepend(title.current);
    };
    putFirst();
    const observer = new MutationObserver(putFirst);
    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, [error]);

  return (
    <main className={styles.main}>
      {/*React moves them into the <head>*/}
      <title ref={title}>Erreur | Kasa</title>
      <meta name="robots" content="noindex" />
      <div className={styles.intro}>
        <h1 className={styles.code}>Oups</h1>
        <p>Les informations n’ont pas pu être chargées. Réessayez dans un instant.</p>
      </div>
      <div className={styles.actions}>
        <button type="button" className={button.button} onClick={() => retry()}>
          Réessayer
        </button>
        {/*full page load: a Next link to the home page, from the home page, would keep this error*/}
        {/*"/kasa", not "/kasa/" (Next would answer with a redirect)*/}
        <a href={process.env.BASE_PATH || "/"} className={button.button}>
          Accueil
        </a>
      </div>
    </main>
  );
}
