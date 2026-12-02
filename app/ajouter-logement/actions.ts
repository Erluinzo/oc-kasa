"use server";

import { redirect } from "next/navigation";
import { createProperty, updateUser, uploadImage, type PropertyDetail } from "@/lib/api";
import { getToken, readToken } from "@/lib/session";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/images";

//text of a field, without the spaces around it
function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

//chosen files only: a file field left empty still sends an empty file
function files(formData: FormData, name: string) {
  return formData.getAll(name).filter((value): value is File => value instanceof File && value.size > 0);
}

//checked boxes or tags: no empty or too long text, no copy
function list(formData: FormData, name: string, max: number) {
  const values = formData.getAll(name).map((value) => String(value).trim());
  return [...new Set(values.filter((value) => value && value.length <= max))];
}

/**
 * Add property form action, run on the Next server. Checks the fields again (the browser
 * checks can be skipped), sends the photos to the API, updates the host (the logged-in user),
 * creates the property, then opens its page.
 * @returns an error message when it fails
 */
export async function addProperty(_state: string | null, formData: FormData): Promise<string | null> {
  const token = await getToken();
  if (!token) redirect("/connexion?next=/ajouter-logement");

  const title = text(formData, "title");
  //forms send new lines as "\r\n"
  const description = text(formData, "description").replaceAll("\r\n", "\n");
  const postalCode = text(formData, "postalCode");
  const location = text(formData, "location");
  const price = Number(formData.get("price"));
  const hostName = text(formData, "hostName");
  const [cover] = files(formData, "cover");
  const pictures = files(formData, "pictures");
  const [hostPicture] = files(formData, "hostPicture");

  //same rules as the form fields
  const textsOk =
    title && title.length <= 100 && description && description.length <= 2000 && /^[0-9]{5}$/.test(postalCode) &&
    location && location.length <= 100 && hostName && hostName.length <= 50;
  if (!textsOk || !Number.isInteger(price) || price < 1 || price > 10000) {
    return "Vérifiez les champs : le titre, la description, le code postal (5 chiffres), la localisation, le prix (de 1 à 10 000 €) et le nom de l’hôte sont obligatoires.";
  }
  if (!cover) return "Ajoutez une image de couverture.";
  const images = [cover, ...pictures, hostPicture].filter(Boolean);
  if (images.some((image) => !IMAGE_TYPES.includes(image.type) || image.size > MAX_IMAGE_SIZE)) {
    return "Chaque image doit être au format JPEG, PNG, WebP, AVIF ou GIF, et faire 10 Mo au maximum.";
  }

  const me = readToken(token).id;
  let property: PropertyDetail | null = null;
  try {
    //the photos go to the API first: the property and the account keep only their addresses
    const urls = await Promise.all([cover, ...pictures].map((image) => uploadImage(token, image)));
    const picture = hostPicture ? await uploadImage(token, hostPicture) : undefined;
    const user = await updateUser(token, me, picture ? { name: hostName, picture } : { name: hostName });
    //null = the API refused the token (too old): nothing more is sent
    if (!urls.includes(null) && picture !== null && user) {
      property = await createProperty(token, {
        title,
        description,
        //cover first in the photos, like the other properties
        cover: urls[0] as string,
        pictures: urls as string[],
        location: `${location} (${postalCode})`,
        price_per_night: price,
        host_id: me,
        equipments: list(formData, "equipments", 50),
        tags: list(formData, "tags", 30),
      });
    }
  } catch (err) {
    console.log(err);
    return "Le logement n’a pas pu être ajouté. Réessayez dans un instant.";
  }
  if (!property) redirect("/connexion?next=/ajouter-logement");
  redirect(`/logement/${property.slug}`);
}
