import type { Metadata } from "next";
import Image from "next/image";
import house from "@/public/about-1.jpg";
import chalet from "@/public/about-2.jpg";
import { SITE_URL, openGraph } from "@/lib/site";
import styles from "./about.module.css";

const title = "À propos | Kasa";
const description =
  "Kasa met en relation des voyageurs en quête d’authenticité avec des hôtes passionnés. Découvrez notre mission.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/a-propos` },
  //preview when the link is shared (the photo path is completed with metadataBase)
  openGraph: { ...openGraph, title, description, url: `${SITE_URL}/a-propos`, images: ["/about-1.jpg"] },
};

/**
 * About page (Figma "À propos"): who Kasa is, its mission, two photos.
 * The photos only decorate the page: empty alt.
 */
export default function AboutPage() {
  return (
    <main className={styles.main}>
      <section className={styles.top}>
        <div className={styles.intro}>
          <h1 className={styles.title}>À propos</h1>
          <p>Chez Kasa, nous croyons que chaque voyage mérite un lieu unique où se sentir bien.</p>
          <p>
            Depuis notre création, nous mettons en relation des voyageurs en quête d’authenticité avec
            des hôtes passionnés qui aiment partager leur région et leurs bonnes adresses.
          </p>
        </div>
        <div className={`${styles.photo} ${styles.wide}`}>
          {/*preload: the largest image at the top of the page (LCP)*/}
          <Image src={house} alt="" fill sizes="(width < 900px) 100vw, 1115px" preload />
        </div>
      </section>

      <section className={styles.mission} aria-labelledby="mission-title">
        <div className={styles.goals}>
          <h2 id="mission-title" className={styles.subtitle}>
            Notre mission est simple :
          </h2>
          <ol className={styles.list}>
            <li>Offrir une plateforme fiable et simple d’utilisation</li>
            <li>Proposer des hébergements variés et de qualité</li>
            <li>Favoriser des échanges humains et chaleureux entre hôtes et voyageurs</li>
          </ol>
        </div>
        <div className={`${styles.photo} ${styles.side}`}>
          <Image src={chalet} alt="" fill sizes="(width < 900px) 100vw, 494px" />
        </div>
        <p className={styles.quote}>
          Que vous cherchiez un appartement cosy en centre-ville, une maison en bord de mer ou un
          chalet à la montagne, Kasa vous accompagne pour que chaque séjour devienne un souvenir
          inoubliable.
        </p>
      </section>
    </main>
  );
}
