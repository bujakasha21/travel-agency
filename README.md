# Biss Tours — novi sajt (draft)

Draft novog sajta za **Babić-Bisstours d.o.o. Zenica** (Biss Tours): autobuske linije, turistička putovanja, školske ekskurzije, najam autobusa i AI asistent. Next.js 16 (App Router) + TypeScript + Tailwind v4 + shadcn/ui, tri jezika (bs / en / de).

> **Demo podaci.** Cijene, termini, slobodna mjesta, recenzije i vozni park služe samo za prikaz. Sve što treba potvrditi s Bissom je u kodu označeno `// TODO: potvrditi s Biss` (`grep -rn "TODO: potvrditi" src`). Odluke koje sam donio sam su u [DECISIONS.md](DECISIONS.md).

## Pokretanje

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

Ostale komande:

```bash
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run build          # produkcijski build (statičke stranice za sva tri jezika)
npm run start          # pokreće build
npm run format         # Prettier (+ sortiranje Tailwind klasa)
```

### Varijable okruženja (`.env.example`)

| Varijabla | Šta radi |
|---|---|
| `ANTHROPIC_API_KEY` | Ključ za AI asistenta. **Bez ključa asistent radi u demo režimu** (ključne riječi + iste pretrage). |
| `ANTHROPIC_MODEL` | Model asistenta, podrazumijevano `claude-sonnet-5-5`. |
| `RESEND_API_KEY`, `INQUIRY_EMAIL` | Slanje upita iz formi mejlom. Bez njih se upiti upisuju u `data/inquiries.json` (nije u gitu). |
| `NEXT_PUBLIC_SITE_URL` | Pravi domen — koristi se za canonical, hreflang, sitemap i JSON-LD. |
| `NEXT_PUBLIC_DEMO_DATA` | `true` = traka "Demo podaci", `noindex` i `robots.txt` zabranjuje indeksiranje. Prije objave staviti `false`. |

## Struktura

```
src/
  app/
    [locale]/              sve stranice; bs bez prefiksa (/linije), en/de s prefiksom (/en/linije)
      linije/ putovanja/ ekskurzije/ najam-autobusa/ kontakt/ o-nama/ novosti/
      sacuvano/ uslovi/ privatnost/ kolacici/ [...rest]/ (404) not-found.tsx
    api/chat/route.ts      AI asistent (Vercel AI SDK, streamText + alati)
    api/og/route.tsx       generisane OG slike
    actions/inquiry.ts     Server Action za sve forme (Zod + honeypot + rate limit)
    sitemap.ts robots.ts icon.svg
  content/                 SADRŽAJ: linije, putovanja, ekskurzije, poslovnice, FAQ, novosti, recenzije, pravni tekstovi, slike
  lib/
    schemas.ts             Zod sheme sadržaja (Office, BusLine, Trip, SchoolTrip, FaqItem, NewsPost, Review)
    data.ts                JEDINI pristup sadržaju (getTrips, searchLines, …) — vraća prevedene DTO-e
    schedule.ts            čiste funkcije voznog reda (koriste ih i klijentske komponente)
    inquiry-schemas.ts     Zod sheme formi (iste na klijentu i serveru)
    inquiries.ts           Resend ili data/inquiries.json
    ai/                    system prompt, alati, demo režim
    redirects.ts           301 sa starog WordPress sajta
    seo.ts format.ts phone.ts site.ts storage.ts rate-limit.ts
  components/              layout, home, lines, trips, school, contact, forms, chat, shared, ui (shadcn)
  i18n/                    next-intl routing, navigacija, request config
  proxy.ts                 next-intl middleware (Next 16 naziv)
messages/                  UI tekstovi: bs.json (izvor), en.json, de.json
docs/screenshots/          sve stranice, desktop i mobilni
```

## Gdje se mijenjaju podaci

Sav sadržaj je u `src/content/*.ts` i validira se Zod shemom pri učitavanju — greška u podacima ruši build, pa se ne može objaviti pokvaren sadržaj. Komponente nikad ne čitaju `content/` direktno, samo preko `src/lib/data.ts`; kad dođe CMS, mijenja se samo `data.ts`.

Polja s prevodom su `{ bs, en?, de? }` (liste: `{ bs: [...], en?: [...] }`). Ako prevod fali, prikazuje se bosanski. UI tekstovi su u `messages/*.json`; ključ koji fali u en/de pada na bosanski.

Cijene su uvijek u **KM**; EUR se računa po fiksnom kursu 1 EUR = 1,95583 KM.

### Kako dodati putovanje

1. U `src/content/trips.ts` dodaj objekat u niz `trips` (najlakše kopiraj postojeće putovanje slične vrste).
2. Obavezno: jedinstven `slug`, `category`, `title`/`summary` (bar `bs`), `months`, `durationDays`/`nights`, `departures` (datum, `status`: `open`/`confirmed`/`soldout`, `seatsLeft`), `pickupPoints`, `prices` (KM), `program` (jedan dan = jedna stavka, broj dana = trajanje), `included`/`excluded`, `documents`, `cancellation`, `images` (Unsplash ili vlastite, s **tačnim** alt tekstom).
3. `npm run build` — ako nešto fali ili je pogrešnog tipa, Zod javlja tačno koje polje.
4. Stranica `/putovanja/<slug>` se generiše sama (i `/en/...`, `/de/...`), putovanje se pojavljuje u katalogu, filterima, sitemapu i AI asistentu.

Linija se dodaje isto u `src/content/lines.ts` (stanice redom s vremenima za oba smjera, `null` = ne staje), a ako je imala stari URL, dodaj slug u `src/lib/redirects.ts`.

## Šta je demo

- **Svi brojevi u sadržaju**: cijene, termini, slobodna mjesta, vremena međustanica (osim Sarajevo–Frankfurt), popusti, vozni park, Google ocjena i recenzije, broj putnika godišnje.
- **Brojevi licenci** (`TODO-SA-0000`, `TODO-ZE-0000`), koordinate poslovnica, linkovi društvenih mreža.
- **Logo** je privremeni SVG; fotografije su s Unsplasha.
- **Pravni tekstovi** su moj nacrt (označeni na stranici).
- **Rezervacije** su upiti: ništa se ne plaća i ne rezerviše automatski, poslovnica potvrđuje.
- **AI asistent** bez ključa radi u demo režimu; s ključem nije testiran (draft nema ključ).

## Sljedeći koraci

1. **Potvrda podataka s Bissom** — red vožnje, cijene, licence, logo, fotografije, pravni tekstovi, lista starih URL-ova za 301 (vidi otvorena pitanja u izvještaju i TODO-ove).
2. **CMS (Payload)** — Payload 3 radi unutar Next.js aplikacije; kolekcije prate postojeće Zod sheme (`schemas.ts`), a `data.ts` se prebaci s `content/*.ts` na Payload Local API. Komponente se ne mijenjaju. Termini i slobodna mjesta kao zasebna kolekcija koju agencija ažurira svaki dan.
3. **Plaćanje (Monri ili WSPay)** — avans za putovanja: korak 3 čarobnjaka postaje "Plati avans" → redirect na hosted payment page → callback potvrđuje uplatu i mijenja status upita. Treba baza (Postgres) za rezervacije i idempotentne callbackove.
4. **Sistem za karte** — integracija s postojećim prodajnim sistemom prevoznika (ili FlixBus partner API za linije koje idu preko njih) umjesto upita; tek tada stvarna raspoloživost sjedišta.
5. **Produkcija** — Vercel; `@upstash/ratelimit` umjesto rate limita u memoriji; Resend s domenom biss-tours.ba (SPF/DKIM); `NEXT_PUBLIC_DEMO_DATA=false`; Google Search Console + nova sitemap; analitika tek uz pristanak (banner je spreman).
