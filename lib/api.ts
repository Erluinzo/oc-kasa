import { cache } from "react";
import { notFound } from "next/navigation";

//runs on the Next server only: the back end sends no CORS headers, so the browser cannot call it
const API_URL = process.env.API_URL ?? "http://localhost:4000";

type User = {
  id: number;
  name: string;
  picture: string | null;
};

export type Property = {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover: string;
  location: string;
  price_per_night: number;
  rating_avg: number;
  ratings_count: number;
  host: User;
};

export type PropertyDetail = Property & {
  pictures: string[];
  equipments: string[];
  tags: string[];
};

/**
 * Sends a request to the Kasa API. No cache: each page load gets fresh data.
 * An API that does not answer in time gives an error, like an API error (same message for the user).
 * @param seconds time to wait for the answer: 10 s, more for an image upload
 */
function callApi(path: string, init: RequestInit = {}, seconds = 10) {
  return fetch(API_URL + path, { cache: "no-store", signal: AbortSignal.timeout(seconds * 1000), ...init });
}

//JSON of an API answer, with the photo addresses inside the site folder (withSiteFolder)
async function readJson<T>(res: Response, path: string): Promise<T> {
  if (!res.ok) {
    throw new Error(`API error ${res.status} on ${path}`);
  }
  return JSON.parse(await res.text(), withSiteFolder);
}

/**
 * JSON.parse helper: photos added with the form come as "/uploads/<file>". The route
 * app/uploads/[file] serves them inside the site folder: "/kasa/uploads/<file>" online.
 * Only the photo fields change (cover, picture, pictures), never a text a user wrote.
 */
function withSiteFolder(key: string, value: unknown) {
  const addFolder = (url: unknown) =>
    typeof url === "string" && url.startsWith("/uploads/") ? process.env.BASE_PATH + url : url;
  if (key === "cover" || key === "picture") return addFolder(value);
  if (key === "pictures" && Array.isArray(value)) return value.map(addFolder);
  return value;
}

type Conversation = {
  user: User;
  last_message: { content: string; created_at: string; from_me: boolean };
  unread: number;
};

type Message = {
  id: number;
  content: string;
  created_at: string;
  from_me: boolean;
};

/**
 * Calls an API route that needs the user to be logged in (token sent in the header).
 * With a body it is a POST (or the given method), else a GET. The body is sent as JSON.
 * When the API answers 404 it calls notFound(), which shows the 404 page. In a Server Action
 * its catch must let it through: unstable_rethrow(err).
 * @returns the JSON answer, or null when the API refuses the token (missing, wrong or too old)
 * @throws Error when the API answers with another error
 */
async function authFetch<T>(path: string, token: string, body?: object, method = body ? "POST" : "GET"): Promise<T | null> {
  const res = await callApi(path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) return null;
  //the asked thing does not exist (for example an unknown user): 404 page
  if (res.status === 404) notFound();
  return readJson<T>(res, path);
}

/**
 * Gets the list of all properties.
 * @throws Error when the API answers with an error status or does not answer
 */
export async function getProperties() {
  const path = "/api/properties";
  return readJson<Property[]>(await callApi(path), path);
}

/**
 * Finds a property with its pictures, equipments and tags by its slug ("appartement-cosy"):
 * the API gives details by id only, so the id is taken from the list.
 * cache(): the page and its metadata ask for the same property, the API is called once.
 * @returns null when no property has this slug (or it was deleted just after the list was read)
 */
export const getPropertyBySlug = cache(async (slug: string) => {
  const property = (await getProperties()).find((item) => item.slug === slug);
  if (!property) return null;
  const path = `/api/properties/${encodeURIComponent(property.id)}`;
  const res = await callApi(path);
  if (res.status === 404) return null;
  return readJson<PropertyDetail>(res, path);
});

/**
 * Sends a login or sign-up form to the API and returns the login token (JWT).
 * @param refused statuses that mean "wrong values": then it returns null
 * @throws Error when the API answers with another error
 */
async function getLoginToken(path: string, body: object, refused: number[]) {
  const res = await callApi(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (refused.includes(res.status)) return null;
  return (await readJson<{ token: string }>(res, path)).token;
}

/**
 * Logs in with an email and a password.
 * @returns the login token (JWT), or null when the email or the password is wrong
 * @throws Error when the API answers with another error
 */
export function login(email: string, password: string) {
  //400: a field is empty, 401: wrong email or password
  return getLoginToken("/auth/login", { email, password }, [400, 401]);
}

/**
 * Creates an account (role "client") and returns its login token.
 * @returns the token, or null when an account already uses this email
 * @throws Error when the API answers with another error
 */
export function register(name: string, email: string, password: string) {
  return getLoginToken("/auth/register", { name, email, password }, [409]);
}

/**
 * Gets the conversations of the logged-in user, newest first.
 * @returns the list, or null when the token is refused
 */
export function getConversations(token: string) {
  return authFetch<Conversation[]>("/api/messages", token);
}

/**
 * Gets the other user and all messages with them, oldest first.
 * The API marks the received messages as read.
 * @param userId id of the other user
 * @returns the conversation, or null when the token is refused
 */
export function getConversation(token: string, userId: number) {
  return authFetch<{ user: User; messages: Message[] }>(`/api/messages/${userId}`, token);
}

/**
 * Sends a message to another user.
 * @param userId id of the other user
 * @returns the message saved by the API, or null when the token is refused
 */
export function sendMessage(token: string, userId: number, content: string) {
  return authFetch<Message>(`/api/messages/${userId}`, token, { content });
}

/**
 * Gets the logged-in user (an admin can get any user). Also tells if the login is still good.
 * @param id user id written inside the token
 * @returns the user, or null when the user is logged out: token refused, or account deleted
 * (its token still works until it is too old, but the API answers 404)
 * @throws Error when the API answers with another error
 */
export async function getUser(token: string, id: number) {
  const path = `/api/users/${id}`;
  const res = await callApi(path, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401 || res.status === 404) return null;
  return readJson<User>(res, path);
}

/**
 * Changes the name and, if given, the picture of the logged-in user.
 * @returns the changed user, or null when the token is refused
 */
export function updateUser(token: string, id: number, changes: { name: string; picture?: string }) {
  return authFetch<User>(`/api/users/${id}`, token, changes, "PATCH");
}

/**
 * Sends an image to the API, which keeps it in its "uploads" folder.
 * The image type must be checked first (IMAGE_TYPES in lib/images.ts).
 * @returns its address as the API saves it ("/uploads/<file>"), or null when the token is refused
 */
export async function uploadImage(token: string, image: File) {
  const body = new FormData();
  body.append("file", image);
  const path = "/api/uploads/image";
  const res = await callApi(path, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body }, 60);
  if (res.status === 401) return null;
  return (await readJson<{ url: string }>(res, path)).url;
}

type NewProperty = {
  title: string;
  description: string;
  cover: string;
  location: string;
  price_per_night: number;
  host_id: number;
  pictures: string[];
  equipments: string[];
  tags: string[];
};

/**
 * Adds a property. The API makes its slug from the title ("appartement-cosy-2" if it is taken).
 * @returns the new property, or null when the token is refused
 */
export function createProperty(token: string, property: NewProperty) {
  return authFetch<PropertyDetail>("/api/properties", token, property);
}

/**
 * Gets an image added with the form, from the API (the API is not public online).
 * @param file file name, for example "1764612345-a1b2c3d4.jpg"
 * @param signal stops the download: when the answer is not used, or when the API is too slow
 * to start answering. No fixed time limit here: the image is sent on to the browser while it
 * comes, and a slow phone can take longer than 10 s
 */
export function getUpload(file: string, signal: AbortSignal) {
  return callApi(`/uploads/${encodeURIComponent(file)}`, { signal });
}
