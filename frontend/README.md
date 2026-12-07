# Vitrea Glass Works — Frontend

Website and admin panel for an architectural glass manufacturer: product and hardware catalog, project portfolio, a multi-step custom quote request, and a back office for managing all of it. English, Turkish and Arabic (RTL).

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router 7 · Framer Motion · Lucide icons.

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build
npm run lint
```

The app runs fully on mock data out of the box. To connect the Node.js backend, copy `.env.example` to `.env.local` and set `VITE_API_URL`.

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the REST API. Empty → in-browser mock database. |
| `VITE_MOCK_LATENCY` | Simulated latency (ms) for mock responses, to exercise loading states. |

## Routes

| Public | | Admin (`/admin`) |
| --- | --- | --- |
| `/` Home | `/projects`, `/projects/:slug` | Overview (KPIs, chart, pipeline) |
| `/products`, `/products/:slug` | `/about`, `/contact`, `/faq` | Products, Accessories, Categories |
| `/accessories`, `/accessories/:slug` | `/quote` (multi-step request) | Services, Projects, Website content |
| `/services` | `/quote-list` (saved items) | Quote requests, Messages, Settings |

Catalog filters, category and search live in the URL (`/products?category=laminated&thickness=10,12`), so filtered views can be shared.

## Project structure

```
src/
  assets/       hardware line drawings (SVG)
  components/   ui/ (Button, Img, Field, Modal, …), layout/ (Navbar, Footer, …), sections/
  data/         seed data: products, accessories, projects, services, FAQ, inbox, site settings
  features/     feature modules: catalog, quote, home, admin, projects, services, site, toast
  hooks/        useAsync, useI18n, useDocumentMeta, useQuoteList, …
  layouts/      RootLayout, MainLayout, AdminLayout
  locales/      en.ts (source of truth), tr.ts, ar.ts, I18nProvider
  pages/        route components (public + admin/)
  routes/       router config and central path helpers
  services/     API client, mock DB, domain services
  types/        domain types
  utils/        formatting, validation, image helpers
```

## Data layer

UI components never touch data directly; they call domain services in `src/services`:

- `apiClient.ts` — `fetch` wrapper; JSON or multipart, typed `ApiError`.
- `collection.ts` — generic CRUD (`list/get/create/update/remove`) per REST resource.
- `catalogService.ts`, `contentService.ts`, `inboxService.ts`, `siteService.ts`, `searchService.ts`.
- `mockDb.ts` — used when `VITE_API_URL` is empty. Seeds from `src/data`, persists to `localStorage`, so admin edits and submitted forms show up across the site. *Settings → Reset demo data* restores the seeds.

Endpoints the backend is expected to provide:

| Resource | Endpoints |
| --- | --- |
| Products / accessories | `GET/POST /products`, `PATCH/DELETE /products/:id` (same for `/accessories`) |
| Categories, services, projects | same CRUD shape: `/categories`, `/services`, `/projects` |
| Quote requests | `POST /quotes` (multipart: `payload` JSON + `attachments` files), CRUD for admin |
| Messages | `POST /messages`, CRUD for admin |
| Site | `GET/PUT /content`, `GET/PUT /settings`, `GET /faqs` |

Entity shapes are defined in `src/types/index.ts`. Localized fields use `{ en, tr, ar }`.

## Internationalization

- `locales/en.ts` is the source dictionary; `tr.ts` and `ar.ts` are typed against it, so a missing key fails the build.
- `useI18n()` returns `t` (dictionary), `l()` (pick a localized value), `f()` (interpolate `{placeholders}`), `lang`, `dir`, `setLang`.
- The selected language is stored in `localStorage` and applied to `<html lang dir>`. Layouts use logical properties (`ms-`, `pe-`, `start-`, `text-start`) and directional icons flip with `rtl:-scale-x-100`, so Arabic mirrors without separate styles.
- To add a language: add a dictionary, register it in `locales/index.ts`, and extend the `Language` type.

## Design system

Tokens are defined in `src/index.css` (`@theme`): `paper #F7F7F5`, `ink #181818`, `stone #747C83`, `steel #31566B`, plus `line`, `mist` and status colours. Typography is Inter Tight (IBM Plex Sans Arabic for Arabic). Motion respects `prefers-reduced-motion`.

## Before going to production

- **Admin authentication is not implemented.** `/admin` is open; protect it once the backend provides auth.
- Photography is Unsplash placeholder imagery referenced in `src/data/images.ts`; replace it with the company's own photos.
- Company name, address and contact details are sample values. Edit them in *Admin → Settings* (or `src/data/site.ts`).
- Admin image uploads are stored as data URLs in demo mode. With a backend they should upload to storage and save the returned URL (see `features/admin/ImageUpload.tsx`).
