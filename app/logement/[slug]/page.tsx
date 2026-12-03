import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon, LocationIcon, StarIcon } from "@/components/Icons";
import button from "@/components/Button.module.css";
import Carousel from "@/components/Carousel";
import Collapse from "@/components/Collapse";
import { getPropertyBySlug } from "@/lib/api";
import { SITE_URL, openGraph } from "@/lib/site";
import styles from "./property.module.css";

/**
 * Title, description, address and share preview of the property page, for search engines
 * and social networks. Next calls it before the page.
 */
export async function generateMetadata({ params }: PageProps<"/logement/[slug]">): Promise<Metadata> {
  const property = await getPropertyBySlug((await params).slug);
  //unknown slug: the 404 page gives its own title
  if (!property) return {};
  const title = `${property.title} | Kasa`;
  const url = `${SITE_URL}/logement/${property.slug}`;
  return {
    title,
    description: property.description,
    alternates: { canonical: url },
    //preview when the link is shared (social networks, messaging apps)
    openGraph: {
      ...openGraph,
      title,
      description: property.description,
      url,
      //absolute address: a photo added with the form is "/kasa/uploads/<file>"
      images: [new URL(property.cover, SITE_URL).href],
    },
  };
}

/**
 * Page of one property (Figma "Page logement"): photos, details and host.
 * The address uses the slug ("/logement/appartement-cosy"), easier to read than the id.
 * Schema.org microdata (itemScope, itemProp) tells search engines what each text is:
 * a vacation rental with its name, place, price, photos and equipments.
 */
export default async function PropertyPage({ params }: PageProps<"/logement/[slug]">) {
  const property = await getPropertyBySlug((await params).slug);
  if (!property) notFound();
  const { host } = property;

  return (
    <main className={styles.main}>
      <div className={styles.back}>
        <Link href="/" className={button.back}>
          <BackIcon />
          Retour aux annonces
        </Link>
      </div>

      <div className={styles.layout} itemScope itemType="https://schema.org/VacationRental">
        <link itemProp="url" href={`${SITE_URL}/logement/${property.slug}`} />
        {property.pictures.map((picture) => (
          <link key={picture} itemProp="image" href={picture} />
        ))}
        <div className={styles.gallery}>
          {/* no photo list: the cover photo is shown instead */}
          <Carousel
            pictures={property.pictures.length > 0 ? property.pictures : [property.cover]}
            title={property.title}
          />
        </div>

        <section className={styles.info}>
          <div className={styles.intro}>
            <div className={styles.heading}>
              <h1 className={styles.title} itemProp="name">
                {property.title}
              </h1>
              <p className={styles.location} itemProp="address">
                <LocationIcon />
                {property.location}
              </p>
              {/* not in Figma, but the backlog asks for the price on this page */}
              <p
                className={styles.price}
                itemProp="makesOffer"
                itemScope
                itemType="https://schema.org/Offer"
              >
                <meta itemProp="price" content={String(property.price_per_night)} />
                <meta itemProp="priceCurrency" content="EUR" />
                <span className={styles.amount}>{property.price_per_night}€</span> par nuit
              </p>
            </div>
            <p itemProp="description" className={styles.description}>
              {property.description}
            </p>
          </div>
          <Collapse title="Équipements">
            <ul className={styles.equipments}>
              {property.equipments.map((item) => (
                <li
                  key={item}
                  className={styles.tag}
                  itemProp="amenityFeature"
                  itemScope
                  itemType="https://schema.org/LocationFeatureSpecification"
                >
                  <span itemProp="name">{item}</span>
                  <meta itemProp="value" content="true" />
                </li>
              ))}
            </ul>
          </Collapse>
          <Collapse title="Catégorie">
            <ul className={styles.tags}>
              {property.tags.map((tag) => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </Collapse>
        </section>

        <aside className={styles.host} aria-labelledby="host-title">
          <h2 id="host-title" className={styles.hostTitle}>
            Votre hôte
          </h2>
          <div className={styles.hostRow}>
            {host.picture && (
              <div className={styles.hostPhoto}>
                {/* the name is written next to it: the photo adds nothing for a screen reader */}
                <Image src={host.picture} alt="" width={82} height={82} />
              </div>
            )}
            <p>{host.name}</p>
            <p className={styles.rating}>
              <StarIcon />
              <span className="sr-only">Note :</span>
              {property.rating_avg}
              <span className="sr-only">sur 5</span>
            </p>
          </div>
          {/* both open the conversation with the host (login first if needed) */}
          <Link href={`/messagerie?avec=${host.id}`} className={`${button.button} ${styles.hostButton}`}>
            Contacter l’hôte
          </Link>
          <Link href={`/messagerie?avec=${host.id}`} className={`${button.button} ${styles.hostButton}`}>
            Envoyer un message
          </Link>
        </aside>
      </div>
    </main>
  );
}
