# Kasa

Front end of Kasa, a website to rent flats and houses between private people. Built with Next.js (App Router) and TypeScript. It reads its data from the Kasa back end (Express.js API).

Online version: https://nx-lab.com/kasa

## Description

What a visitor can do:

- **Home page**: see all the properties as cards (photo, title, price) and add them to the favorites with the heart.
- **Property page**: photo carousel (loops, works with the keyboard), description, price and host; equipments and categories in open/close blocks.
- **Favorites**: the hearts are saved in the browser (localStorage) and shown on the "Favoris" page.
- **Account**: sign up, log in and log out. The sign-up sends no confirmation email (the API cannot send emails).
- **Messaging**: a logged-in user can write to a host ("Envoyer un message" on a property page) and read the conversations.
- **Add a property**: a logged-in user fills in a form with photos, equipments and categories; the property then gets its own page.
- About page and 404 page.

How it is built:

- Pages are made on the server (Server Components): fast first display and good for search engines. Only the parts that react to the user (carousel, open/close blocks, favorites, forms, mobile menu) run in the browser.
- Forms use Server Actions. The login token stays in an httpOnly cookie: the page JavaScript cannot read it.
- All API calls are made by the Next server, so the API can stay private.
- Images use `next/image` (right size for each screen, lazy loading).
- SEO: meta tags, share previews (Open Graph), `sitemap.xml`, `robots.txt` and Schema.org data on the property pages.
- Accessibility: WCAG 2.1 AA (keyboard, screen readers, contrast).
- Styles: CSS Modules, responsive from 320 px wide (mobile, tablet, desktop), as in the Figma mockup.

## Requirements

- Node.js 22 (22.22.2+), 24 (24.15+) or 26+ (needed by the test tools)
- npm
- The Kasa back end, this version: https://github.com/Erluinzo/oc-kasa-backend (the OpenClassrooms API with messaging added; logged-in clients can also add a property)

## Install

```bash
git clone https://github.com/Erluinzo/oc-kasa.git
cd oc-kasa
npm install
```

## Run

1. Start the back end on port 4000, in its own folder next to the front end (`cd ..` from the `oc-kasa` folder). The first start creates the database and adds the demo properties:

```bash
cd ..
git clone https://github.com/Erluinzo/oc-kasa-backend.git
cd oc-kasa-backend
npm install
PORT=4000 npm start
```

The commands that start with a variable (`PORT=4000 npm start` here, `SITE_URL=…`, `BASE_PATH=…` and `NODE_ENV=…` below) are for macOS, Linux or Git Bash. In Windows PowerShell, write `$env:PORT=4000; npm start`. The API address (`API_URL`, below) goes in a `.env.local` file, which works on every system.

2. In a second terminal, in the `oc-kasa` folder, start the front end (development mode):

```bash
npm run dev
```

Then open http://localhost:3000. To use messaging or add a property, create an account: "Inscrivez-vous" on the login page.

The hosts of the demo properties have no login account: a message sent to them is never read. To test messaging in both directions, create two accounts, add a property with the first one ("Ajouter un logement"), then write to its host from the second one.

The API address is `http://localhost:4000` by default. To use another one, set `API_URL` in a `.env.local` file:

```
API_URL=http://localhost:4000
```

Production mode:

```bash
npm run build
npm start
```

In production mode the login cookie is `secure`: test `npm start` in Chrome or Firefox (Safari refuses it on http://localhost), or behind https.

For the online version, give the public address at build time. It is used for the complete links of the sitemap (`/sitemap.xml`) and the meta tags. `BASE_PATH` is only needed when the site is in a sub-folder. `SITE_URL` is only needed at build time; `BASE_PATH` at build and at start (Next reads its folder setting again when it starts):

```bash
SITE_URL=https://example.com BASE_PATH=/kasa npm run build
BASE_PATH=/kasa npm start
```

Online, start the back end in production mode with a strong secret for the login tokens. The API stays private (only the Next server calls it): by default it listens on this computer only (`127.0.0.1`); `HOST=0.0.0.0` would open it to the network, so keep the Next server on the same computer:

```bash
NODE_ENV=production JWT_SECRET="a-long-random-text" PORT=4000 npm start
```

Without `JWT_SECRET` the back end makes a random secret at each start: every login then ends when it restarts.

`robots.txt`: search engines read it only at the root of the host. When the site is in a sub-folder (`/kasa` online), also add the sitemap line to the root `robots.txt` of the host: `Sitemap: https://example.com/kasa/sitemap.xml`.

## Tests

Unit tests use Vitest and Testing Library. Each test file sits next to the file it tests:

- `components/Carousel.test.tsx`: photo carousel
- `components/Favorites.test.tsx`: favorites saved in localStorage
- `app/favoris/FavoriteList.test.tsx`: favorites page list
- `lib/forms.test.ts`: page opened after login (`next`), only inside the site

```bash
npm test
```

## Folders

- `app/`: pages and layouts (App Router), with the Server Actions of the forms
- `components/`: reusable interface parts
- `lib/`: code that talks to the API and shared helpers
- `proxy.ts`: runs before each request (Next 16 name of the middleware): refuses every POST over 1 MB (413), except on the add property page
