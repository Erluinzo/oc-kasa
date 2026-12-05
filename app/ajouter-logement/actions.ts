"use server";

import { unstable_rethrow } from "next/navigation";
import { createProperty, updateUser, uploadImage, type PropertyDetail } from "@/lib/api";
import { actionRedirect, loginPath, sentWithJs, text } from "@/lib/forms";
import { IMAGE_TYPES, MAX_FORM_SIZE, MAX_IMAGE_SIZE, megabytes } from "@/lib/images";
import { getLogin, logInAgain } from "@/lib/session";
import {
  EQUIPMENTS,
  MAX_DESCRIPTION,
  MAX_HOST_NAME,
  MAX_LOCATION,
  MAX_PICTURES,
  MAX_PRICE,
  MAX_TAG,
  MAX_TAGS,
  MAX_TITLE,
  PRICE_RANGE,
  TAGS,
  type AddValues,
} from "./fields";

//chosen files only: a file field left empty still sends an empty file
function files(formData: FormData, name: string) {
  return formData.getAll(name).filter((value): value is File => value instanceof File && value.size > 0);
}

/**
 * Image type read from the first bytes of the file: the type sent by the browser only comes
 * from the file name, so "photo.png" could hold anything. null: none of IMAGE_TYPES.
 */
async function realType(file: File) {
  //64 bytes: enough for the AVIF brands
  const bytes = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const head = String.fromCharCode(...bytes);
  if (head.startsWith("\xFF\xD8\xFF")) return "image/jpeg";
  if (head.startsWith("\x89PNG")) return "image/png";
  if (head.startsWith("GIF8")) return "image/gif";
  if (head.startsWith("RIFF") && head.slice(8, 12) === "WEBP") return "image/webp";
  if (head.slice(4, 8) === "ftyp") {
    //main brand avif, or a general image brand (mif1, msf1) with avif in the compatible brands
    //(4 letters each, after the 4-byte version, until the end of the "ftyp" box)
    const brand = head.slice(8, 12);
    const brands: string[] = head.slice(16, new DataView(bytes.buffer).getUint32(0)).match(/[^]{4}/g) ?? [];
    if (["avif", "avis"].includes(brand) || (["mif1", "msf1"].includes(brand) && brands.includes("avif"))) return "image/avif";
  }
  return null;
}

type AddState = { error: string; values: AddValues } | null;

/**
 * Add property form action, run on the Next server. Checks the fields again (the browser
 * checks can be skipped), sends the photos to the API, creates the property, then updates
 * the host (the logged-in user) and opens the property page.
 * @returns an error message and the typed values (to show them again) when it fails
 */
export async function addProperty(_state: AddState, formData: FormData): Promise<AddState> {
  const here = "/ajouter-logement";
  const login = await getLogin();
  if (!login) return actionRedirect(loginPath(here));

  //tags: no empty or too long text, no copy
  const sentTags = formData.getAll("tags").map((value) => String(value).trim());
  const tags = [...new Set(sentTags.filter((tag) => tag && tag.length <= MAX_TAG))];
  const values: AddValues = {
    title: text(formData, "title"),
    description: text(formData, "description"),
    postalCode: text(formData, "postalCode"),
    location: text(formData, "location"),
    price: text(formData, "price"),
    hostName: text(formData, "hostName"),
    //only the boxes of the form
    equipments: EQUIPMENTS.filter((name) => formData.getAll("equipments").includes(name)),
    tags,
  };
  const { title, description, postalCode, location, hostName, equipments } = values;
  const price = Number(values.price);
  const [cover] = files(formData, "cover");
  const pictures = files(formData, "pictures");
  const [hostPicture] = files(formData, "hostPicture");
  //without JavaScript the page is made again: the file fields come back empty (a page can't fill them)
  const noJs = !(await sentWithJs());
  const fail = (error: string) => ({ error: noJs ? `${error} Choisissez à nouveau vos photos.` : error, values });

  //every check before the uploads: nothing is sent to the API for a wrong form
  const textsOk =
    title && title.length <= MAX_TITLE && description && description.length <= MAX_DESCRIPTION &&
    /^[0-9]{5}$/.test(postalCode) && location && location.length <= MAX_LOCATION && hostName &&
    hostName.length <= MAX_HOST_NAME;
  if (!textsOk || !Number.isInteger(price) || price < 1 || price > MAX_PRICE) {
    return fail(`Vérifiez les champs : le titre, la description, le code postal (5 chiffres), la localisation, le prix (${PRICE_RANGE}) et le nom de l’hôte sont obligatoires.`);
  }
  if (equipments.length === 0) return fail("Choisissez au moins un équipement.");
  if (tags.filter((tag) => !TAGS.includes(tag)).length > MAX_TAGS) {
    return fail(`Ajoutez ${MAX_TAGS} catégories personnalisées au maximum.`);
  }
  if (!cover) return fail("Ajoutez une image de couverture.");
  if (pictures.length > MAX_PICTURES) return fail(`Ajoutez ${MAX_PICTURES} images du logement au maximum.`);
  const images = [cover, ...pictures, hostPicture].filter(Boolean);
  //also checked by the form, but only with JavaScript
  if (images.reduce((total, image) => total + image.size, 0) > MAX_FORM_SIZE) {
    return fail(`Les images sont trop lourdes : ${megabytes(MAX_FORM_SIZE)} au maximum en tout.`);
  }
  const types = await Promise.all(images.map(realType));
  //the first bytes must say the same type as the browser
  if (images.some((image, i) => !IMAGE_TYPES.includes(image.type) || types[i] !== image.type || image.size > MAX_IMAGE_SIZE)) {
    return fail(`Chaque image doit être au format JPEG, PNG, WebP, AVIF ou GIF, et faire ${megabytes(MAX_IMAGE_SIZE)} au maximum.`);
  }

  const { token, id } = login;
  let property: PropertyDetail | null = null;
  let picture: string | null | undefined;
  //when it fails, the photos already sent stay in the API: it deletes unused photos after 1 hour
  try {
    //the photos go to the API first: the property and the account keep only their addresses
    const urls = await Promise.all([cover, ...pictures].map((image) => uploadImage(token, image)));
    picture = hostPicture ? await uploadImage(token, hostPicture) : undefined;
    //null = the API refused the token (too old): nothing more is sent
    if (!urls.includes(null) && picture !== null) {
      property = await createProperty(token, {
        title,
        description,
        //cover first in the photos, like the other properties
        cover: urls[0] as string,
        pictures: urls as string[],
        location: `${location} (${postalCode})`,
        price_per_night: price,
        host_id: id,
        equipments,
        tags,
      });
    }
  } catch (err) {
    //let notFound() through (API 404)
    unstable_rethrow(err);
    console.log(err);
    return fail("Le logement n’a pas pu être ajouté. Réessayez dans un instant.");
  }
  if (!property) return logInAgain(here);

  //the account changes only once the property exists. If this fails the property is
  //still there: no error, its page opens (the host keeps the old name or photo)
  try {
    await updateUser(token, id, picture ? { name: hostName, picture } : { name: hostName });
  } catch (err) {
    console.log(err);
  }
  return actionRedirect(`/logement/${property.slug}`);
}
