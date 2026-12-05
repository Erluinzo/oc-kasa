import { MAX_NAME } from "@/lib/limits";

//values and limits of the add property form, used by the form (browser checks) and by its
//action (the same checks again on the server)

export const MAX_TITLE = 100;
export const MAX_DESCRIPTION = 2000;
export const MAX_LOCATION = 100;
export const MAX_PRICE = 10000;
//"de 1 à 10 000 €", for the messages (French thousands space)
export const PRICE_RANGE = `de 1 à ${MAX_PRICE.toLocaleString("fr-FR")} €`;
//the account name: first name + space + last name of the sign-up
export const MAX_HOST_NAME = MAX_NAME * 2 + 1;
//photos of the property, without the cover: no form with thousands of uploads
export const MAX_PICTURES = 20;
export const MAX_TAG = 30;
//tags written by the user (the TAGS below are not counted)
export const MAX_TAGS = 20;

//Figma order: the first 12 in the left column, the next 12 in the right one
export const EQUIPMENTS = [
  "Micro-Ondes",
  "Douche italienne",
  "Frigo",
  "WIFI",
  "Parking",
  "Sèche Cheveux",
  "Machine à laver",
  "Cuisine équipée",
  "Télévision",
  "Chambre Séparée",
  "Climatisation",
  "Frigo Américain",
  "Clic-clac",
  "Four",
  "Rangements",
  "Lit",
  "Bouilloire",
  "SDB",
  "Toilettes sèches",
  "Cintres",
  "Baie vitrée",
  "Hotte",
  "Baignoire",
  "Vue Parc",
];

//Figma shows these, some of them twice: each one is kept once
export const TAGS = ["Parc", "Night Life", "Culture", "Nature", "Touristique", "Vue sur mer", "Pour les couples", "Famille", "Forêt"];

//what the user typed, sent back by the action after an error: without JavaScript the page is
//made again and the fields get these values back
export type AddValues = {
  title: string;
  description: string;
  postalCode: string;
  location: string;
  price: string;
  hostName: string;
  equipments: string[];
  tags: string[];
};
