# Travel Agency Website

Website for a bus and travel agency. It covers scheduled international bus lines, organised trips, school excursions, bus rental and contact. An AI assistant helps visitors find trips and departures. The site is bilingual (Bosnian / English) and shows prices in KM or EUR.

> **Draft with demo data.** Prices, dates, free seats and reviews are placeholders. Everything that still needs confirmation is marked `TODO` in the code (`grep -rn "TODO" src`). Design and content decisions are logged in [DECISIONS.md](DECISIONS.md).

## Features

- **Bus lines**
  - Search by from / to / date / return date / passengers.
  - Weekly timetables, with every stop for both directions.
  - Stops shown on a map (Leaflet) and as a timeline.
  - FAQ per line and a ticket request form.
- **Trips**
  - Catalogue with filters (category, month, budget, destination).
  - Calendar by month.
  - Detail page with day-by-day programme, departures and free seats, pickup points, what is and isn't included, documents and cancellation terms.
  - Multi-step booking request.
  - Saved trips (favourites).
- **School excursions:** programmes and an inquiry form for schools.
- **Bus rental:** request form for charter transport.
- **AI assistant**
  - Chat that searches trips and lines through tools (Vercel AI SDK + Claude).
  - Without an API key it falls back to a keyword-based demo mode that uses the same searches.
- **Inquiries**
  - All forms are validated with Zod on the client and the server, with a honeypot and rate limiting.
  - Sent by email via Resend, or saved locally when no key is set.
- **SEO**
  - Canonical and hreflang tags, a sitemap and robots.txt.
  - JSON-LD and generated Open Graph images.
  - 301 redirects from the old site's URLs.
- **i18n and currency**
  - Bosnian is the default language with no URL prefix (`/linije`); English uses `/en/...`.
  - Prices are stored in KM and converted to EUR at a fixed rate.
- **Other pages:** news, about, contact (offices, opening hours), legal pages and a cookie consent banner.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions), React, TypeScript
- [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- [next-intl](https://next-intl.dev) for routing and translations
- [Zod](https://zod.dev) for content schemas and forms, plus React Hook Form
- [Vercel AI SDK](https://ai-sdk.dev) with the Anthropic provider
- [Leaflet](https://leafletjs.com) / React Leaflet for maps
- [Resend](https://resend.com) for email
- Fonts: Montserrat (headings), Work Sans (text), Kaushan Script (slogan)

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

Other commands:

```bash
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run build          # production build (static pages for both languages)
npm run start          # serve the build
npm run format         # Prettier (+ Tailwind class sorting)
```

### Environment variables

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | API key for the AI assistant. Without it the assistant runs in demo mode. |
| `ANTHROPIC_MODEL` | Assistant model (default `claude-sonnet-5-5`). |
| `RESEND_API_KEY`, `INQUIRY_EMAIL` | Send form inquiries by email. Without them inquiries are written to `data/inquiries.json`, which is git-ignored. |
| `NEXT_PUBLIC_SITE_URL` | Public domain, used for canonical URLs, hreflang, the sitemap and JSON-LD. |
| `NEXT_PUBLIC_DEMO_DATA` | `true` shows a "demo data" bar and blocks indexing (`noindex` and robots.txt). Set it to `false` for production. |

## Project structure

```
src/
  app/
    [locale]/          all pages (lines, trips, excursions, bus rental, contact, about, news, legal, 404)
    api/chat/          AI assistant endpoint (streamText + tools)
    api/og/            generated Open Graph images
    actions/           Server Action for all forms
    sitemap.ts robots.ts
  content/             CONTENT: lines, trips, excursions, offices, FAQ, news, reviews, legal texts, images
  lib/
    schemas.ts         Zod schemas for all content
    data.ts            the only access point to content (returns translated DTOs)
    schedule.ts        pure timetable helpers (shared by server and client)
    inquiry-schemas.ts form schemas (shared by client and server)
    inquiries.ts       Resend or local JSON
    ai/                system prompt, tools, demo mode
    redirects.ts       301 redirects from old URLs
  components/          layout, home, lines, trips, school, contact, forms, chat, shared, ui
  i18n/                next-intl routing and request config
  proxy.ts             next-intl middleware
messages/              UI strings: bs.json (source), en.json
public/images/         photos and logo
```

## Editing content

All content lives in `src/content/*.ts` and is validated against Zod schemas when it is loaded. Invalid data fails the build, so broken content can't be deployed. Components never read `content/` directly, only through `src/lib/data.ts`, so moving to a CMS later means changing only that file.

- **Translations**
  - Translatable fields are `{ bs, en? }`; a missing translation falls back to Bosnian.
  - UI strings are in `messages/*.json`.
- **Add a trip**
  - Copy a similar entry in `src/content/trips.ts` and give it a unique `slug`.
  - Run `npm run build`: Zod reports any missing or wrong field.
  - The page `/putovanja/<slug>` is generated automatically. The trip also appears in the catalogue, filters, sitemap and AI assistant.
- **Add a bus line:** same approach in `src/content/lines.ts`. Stops are listed in order with times for both directions (`null` = no stop). If the line had an old URL, add it to `src/lib/redirects.ts`.

## Out of scope (possible next steps)

- **Online payment.** Bookings are inquiries; the agency confirms them manually. A payment provider could later handle deposits.
- **Database and CMS.** Content is in TypeScript files; Payload CMS could replace `data.ts` without touching components.
- **Seat-level ticket sales.** This needs integration with the carrier's ticketing system.
- **User accounts.**

Before going to production:

- Set `NEXT_PUBLIC_DEMO_DATA=false`.
- Configure Resend with the agency's domain.
- Replace the in-memory rate limiter with a shared store (e.g. Upstash).
- Load analytics only after cookie consent.
