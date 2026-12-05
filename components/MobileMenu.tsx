"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { logOut } from "@/app/actions";
import picto from "@/public/logo-picto.svg";
import button from "./Button.module.css";
import { CloseIcon, MenuIcon } from "./Icons";
import NavLink from "./NavLink";
import styles from "./MobileMenu.module.css";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/messagerie", label: "Messagerie" },
  { href: "/favoris", label: "Favoris" },
];

/**
 * Menu button and full-screen menu for small screens (Figma "Menu / mobile open").
 * Client component: it opens and closes the menu.
 * A native modal <dialog> keeps the focus inside, closes with Escape
 * and gives the focus back to the menu button.
 * The buttons also have HTML "invoker commands" (command, commandfor): the browser opens and
 * closes the menu by itself, even before the JavaScript is loaded. Once it is loaded, onClick
 * does it (also for browsers without commands) and cancels the command (preventDefault), so it
 * is not done twice. The attributes are spread: React passes them on, its types do not know
 * them yet.
 * @param loggedIn adds the "Se déconnecter" line
 */
export default function MobileMenu({ loggedIn }: { loggedIn: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);

  //from 900px this menu is hidden (desktop menu): an open modal would leave the page blocked,
  //for example when a tablet turns to landscape. Same width as Header.module.css
  useEffect(() => {
    const desktop = window.matchMedia("(width >= 900px)");
    const close = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  //a link (or logout) click changes the page without reloading it, so the menu must be closed by hand
  function closeOnLink(event: MouseEvent) {
    if ((event.target as HTMLElement).closest("a, button[type=submit]")) dialog.current?.close();
  }

  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        {...{ command: "show-modal", commandfor: "mobile-menu" }}
        onClick={(event) => {
          event.preventDefault();
          dialog.current?.showModal();
        }}
      >
        <MenuIcon />
      </button>
      <dialog ref={dialog} id="mobile-menu" className={styles.menu} aria-label="Menu" onClick={closeOnLink}>
        <div className={styles.top}>
          <Link href="/">
            <Image src={picto} alt="Kasa, accueil" width={46} height={53} />
          </Link>
          <button
            type="button"
            className={styles.close}
            aria-label="Fermer le menu"
            autoFocus
            {...{ command: "close", commandfor: "mobile-menu" }}
            onClick={(event) => {
              event.preventDefault();
              dialog.current?.close();
            }}
          >
            <CloseIcon />
          </button>
        </div>
        <nav className={styles.nav} aria-label="Navigation principale">
          <ul className={styles.links}>
            {LINKS.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href} className={styles.link}>
                  {link.label}
                </NavLink>
              </li>
            ))}
            {loggedIn && (
              <li>
                <form action={logOut}>
                  <button type="submit" className={`${styles.link} ${styles.logout}`}>
                    Se déconnecter
                  </button>
                </form>
              </li>
            )}
          </ul>
        </nav>
        <NavLink href="/ajouter-logement" className={`${button.button} ${styles.add}`}>
          Ajouter un logement
        </NavLink>
      </dialog>
    </>
  );
}
