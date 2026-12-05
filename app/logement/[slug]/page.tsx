import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LocationIcon, StarIcon } from "@/components/Icons";
import Avatar from "@/components/Avatar";
import BackLink from "@/components/BackLink";
import button from "@/components/Button.module.css";
import Carousel from "@/components/Carousel";
import Collapse from "@/components/Collapse";
import { getPropertyBySlug } from "@/lib/api";
import { getLogin } from "@/lib/session";
import { SITE_URL, openGraph } from "@/lib/site";
import styles from "./property.module.css";

//search engines show about 155 characters: longer text is cut at a word end, with "…"
function shortText(text: string) {
  if (text.length <= 155) return text;
  //last space in the first 156 characters: the words before it are whole
  const space = text.lastIndexOf(" ", 155);
  //no space near the end (a long link): the cut is inside the word
  return text.slice(0, space > 100 ? space : 155) + "…";
}

/**
 * Title, description, address and share preview of the property page, for search engines
 * and social networks. Next calls it before the page.
 */
export async function generateMetadata({ params }: PageProps<"/logement/[slug]">): Promise<Metadata> {
  const property = await getPropertyBySlug((await params).slug);
  //unknown slug: the 404 page gives its own title
  if (!property) return {};
  const title = `${property.title} | Kasa`;
  const description = shortText(property.description);
  const url = `${SITE_URL}/logement/${property.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    //preview when the link is shared (social networks, messaging apps)
    openGraph: {
      ...openGraph,
      title,
      description,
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
  //no "write to the host" buttons on my own property (the id in the token is enough to hide them)
  const mine = (await getLogin())?.id === host.id;
  //no photo list: the cover photo is shown instead
  const pictures = property.pictures.length > 0 ? property.pictures : [property.cover];
  //search engines get the rating only when it comes from user ratings: the demo
  //properties have a rating but 0 ratings, and a rating without a count is not valid
  const rated = property.ratings_count > 0;
  const ratingData = rated
    ? { itemProp: "aggregateRating", itemScope: true, itemType: "https://schema.org/AggregateRating" }
    : {};

  return (
    <main className={styles.main}>
      <div className={styles.back}>
        <BackLink href="/">Retour aux annonces</BackLink>
      </div>

      <div className={styles.layout} itemScope itemType="https://schema.org/VacationRental">
        <meta itemProp="identifier" content={property.id} />
        <link itemProp="url" href={`${SITE_URL}/logement/${property.slug}`} />
        {/*index in the keys: the API could give the same photo, equipment or tag twice*/}
        {pictures.map((picture, index) => (
          <link key={index} itemProp="image" href={picture} />
        ))}
        <div className={styles.gallery}>
          {/*key: another property gets a new carousel, which starts at its first photo*/}
          <Carousel key={property.id} pictures={pictures} title={property.title} />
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
              {/*not in Figma, but the backlog asks for the price on this page*/}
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
          {/*no empty block: a property can have no equipment or no category*/}
          {property.equipments.length > 0 && (
            <Collapse title="Équipements">
              <ul className={styles.equipments}>
                {property.equipments.map((item, index) => (
                  <li
                    key={index}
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
          )}
          {property.tags.length > 0 && (
            <Collapse title="Catégorie">
              <ul className={styles.tags}>
                {property.tags.map((tag, index) => (
                  <li key={index} className={styles.tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            </Collapse>
          )}
        </section>

        <aside className={styles.host} aria-labelledby="host-title">
          <h2 id="host-title" className={styles.hostTitle}>
            Votre hôte
          </h2>
          <div className={styles.hostRow}>
            <Avatar name={host.name} picture={host.picture} size="host" />
            <p>{host.name}</p>
            {/*no rating yet (a new property has 0): no star. Figma only shows a star with a number*/}
            {property.rating_avg > 0 && (
              <p className={styles.rating} {...ratingData}>
                {rated && (
                  <>
                    <meta itemProp="ratingValue" content={String(property.rating_avg)} />
                    <meta itemProp="ratingCount" content={String(property.ratings_count)} />
                    <meta itemProp="bestRating" content="5" />
                  </>
                )}
                <StarIcon />
                <span className="sr-only">Note :</span>
                {property.rating_avg.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}
                <span className="sr-only">sur 5</span>
              </p>
            )}
          </div>
          {/*both open the conversation with the host (login first if needed). No prefetch:
          opening a conversation marks its messages as read*/}
          {!mine && (
            <>
              <Link href={`/messagerie?avec=${host.id}`} prefetch={false} className={`${button.button} ${styles.hostButton}`}>
                Contacter l’hôte
              </Link>
              <Link href={`/messagerie?avec=${host.id}`} prefetch={false} className={`${button.button} ${styles.hostButton}`}>
                Envoyer un message
              </Link>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
