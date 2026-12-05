import Image from "next/image";
import Link from "next/link";
import { logOut } from "@/app/actions";
import { getToken } from "@/lib/session";
import { HeartIcon, LogoutIcon, MessageIcon } from "./Icons";
import MobileMenu from "./MobileMenu";
import NavLink from "./NavLink";
import logo from "@/public/logo.svg";
import picto from "@/public/logo-picto.svg";
import styles from "./Header.module.css";

/**
 * Site header (Figma "Menu"): links, logo and favorites / messages icons,
 * or on small screens the small logo and the menu button.
 * Server component: only the mobile menu and the links (NavLink) inside it run in the browser.
 * A logged-in user also gets the logout button (not in Figma).
 */
export default async function Header() {
  const loggedIn = (await getToken()) !== null;

  return (
    <header className={styles.header}>
      <nav className={`${styles.nav} ${loggedIn ? styles.loggedIn : ""}`} aria-label="Navigation principale">
        <ul className={styles.group}>
          <li>
            {/*data-text is the bold copy shown on hover (see Header.module.css)*/}
            <NavLink href="/" className={styles.link} data-text="Accueil">
              Accueil
            </NavLink>
          </li>
          <li>
            <NavLink href="/a-propos" className={styles.link} data-text="À propos">
              À propos
            </NavLink>
          </li>
        </ul>
        <Link href="/" className={styles.logo}>
          <Image src={logo} alt="Kasa, accueil" width={113} height={40} loading="eager" />
        </Link>
        <ul className={styles.group}>
          <li>
            <NavLink
              href="/ajouter-logement"
              className={`${styles.link} ${styles.add}`}
              data-text="+Ajouter un logement"
            >
              +Ajouter un logement
            </NavLink>
          </li>
          <li className={styles.icons}>
            <NavLink href="/favoris" className={styles.icon} aria-label="Favoris">
              <HeartIcon />
            </NavLink>
            <span className={styles.separator} aria-hidden="true" />
            <NavLink href="/messagerie" className={styles.icon} aria-label="Messagerie">
              <MessageIcon />
            </NavLink>
            {/*an icon like its neighbours: the words "Se déconnecter" do not fit in the Figma menu*/}
            {loggedIn && (
              <>
                <span className={styles.separator} aria-hidden="true" />
                <form action={logOut} className={styles.logout}>
                  <button
                    type="submit"
                    className={styles.icon}
                    aria-label="Se déconnecter"
                    title="Se déconnecter"
                  >
                    <LogoutIcon />
                  </button>
                </form>
              </>
            )}
          </li>
        </ul>
      </nav>
      <div className={styles.mobile}>
        <Link href="/" className={styles.logo}>
          {/*eager: on phones this logo is at the top of the screen*/}
          <Image src={picto} alt="Kasa, accueil" width={46} height={53} loading="eager" />
        </Link>
        <MobileMenu loggedIn={loggedIn} />
      </div>
    </header>
  );
}
