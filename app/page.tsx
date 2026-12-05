import type { Metadata } from "next";
import { Suspense } from "react";
import { getImageProps } from "next/image";
import PropertyList, { PropertyListSkeleton } from "@/components/PropertyList";
import { getProperties } from "@/lib/api";
import { SITE_DESCRIPTION, SITE_URL, openGraph } from "@/lib/site";
import hero from "@/public/hero.jpg";
import heroMobile from "@/public/hero-mobile.jpg";
import styles from "./home.module.css";

/**
 * Loads the properties from the API. It is a separate component so the page
 * can show everything else at once and a skeleton here while the API answers.
 */
async function Properties() {
  const properties = await getProperties();
  return <PropertyList properties={properties} />;
}

export const metadata: Metadata = {
  //the one address search engines should keep for this page (without "?..." or a last "/")
  alternates: { canonical: SITE_URL },
  //preview when the link is shared. A path is completed with metadataBase: "https://nx-lab.com/kasa/hero.jpg"
  openGraph: { ...openGraph, description: SITE_DESCRIPTION, url: SITE_URL, images: ["/hero.jpg"] },
};

/**
 * Home page (Figma "Page d'accueil"): hero photo, then the list of properties.
 */
export default function Home() {
  //the frame shows only the middle band of the photo: each screen gets a file cut to what it shows
  //(phones: 471x458, bigger screens: 1117x458), so a phone downloads much less.
  //fetchPriority high + no lazy loading: it is the largest image of the page (LCP)
  const common = { alt: "", fetchPriority: "high", loading: "eager" } as const;
  const mobile = getImageProps({ ...common, src: heroMobile, width: 471, height: 458, sizes: "471px" });
  const large = getImageProps({ ...common, src: hero, width: 1117, height: 458, sizes: "1117px" });

  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          Chez vous, <br className={styles.break} />
          partout et ailleurs
        </h1>
        <p>
          Avec Kasa, vivez des séjours uniques dans des hébergements chaleureux, sélectionnés avec
          soin par nos hôtes.
        </p>
        <div className={styles.photo}>
          {/*decorative photo: empty alt*/}
          <picture>
            <source
              media="(width < 520px)"
              srcSet={mobile.props.srcSet}
              sizes="471px"
              width={471}
              height={458}
            />
            <img {...large.props} alt="" />
          </picture>
        </div>
      </section>

      {/*id: the "Logements" button of the 404 page and the link of the empty favorites page come here*/}
      <div id="logements">
        <Suspense fallback={<PropertyListSkeleton />}>
          <Properties />
        </Suspense>
      </div>

      <section className={styles.how} aria-labelledby="how-title">
        <div className={styles.howIntro}>
          <h2 id="how-title" className={styles.howTitle}>
            Comment ça marche ?
          </h2>
          <p>
            Que vous partiez pour un week-end improvisé, des vacances en famille ou un voyage
            professionnel,
            <br />
            Kasa vous aide à trouver un lieu qui vous ressemble.
          </p>
        </div>
        <ol className={styles.steps}>
          <li className={styles.step}>
            <h3 className={styles.stepTitle}>Recherchez</h3>
            <p className={styles.stepText}>
              Entrez votre destination, vos dates et laissez Kasa faire le reste
            </p>
          </li>
          <li className={styles.step}>
            <h3 className={styles.stepTitle}>Réservez</h3>
            <p className={styles.stepText}>
              Profitez d’une plateforme sécurisée
              <br />
              et de profils d’hôtes vérifiés.
            </p>
          </li>
          <li className={styles.step}>
            <h3 className={styles.stepTitle}>Vivez l’expérience</h3>
            <p className={styles.stepText}>
              Installez-vous, profitez de votre séjour,
              <br />
              et sentez-vous chez vous, partout.
            </p>
          </li>
        </ol>
      </section>
    </main>
  );
}
