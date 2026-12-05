import Image from "next/image";
import picto from "@/public/logo-picto.svg";
import styles from "./Footer.module.css";

/**
 * Site footer: small logo and copyright (Figma "Footer").
 */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Image src={picto} alt="Kasa" width={46} height={53} />
      {/*English text of the Figma on a French page: screen readers read it in English*/}
      <p className={styles.copyright} lang="en">
        © 2025 Kasa. All rights reserved
      </p>
    </footer>
  );
}
