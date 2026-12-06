# Odluke donesene samostalno (draft)

Svaka odluka koju sam donio bez pitanja, s razlogom. Kad se nešto potvrdi s Bissom, ažurirati ovdje.

## Tehnika

1. **Next.js 16.5, App Router, Turbopack.** `create-next-app@latest` je dao 16.5 s uključenim `cacheComponents` i `partialPrefetching`. **Isključio sam ih**: sav sadržaj je statičan (`generateStaticParams`), a Cache Components traže dodatne `Suspense` granice za sve što čita `params`/`searchParams` i dodatnu pažnju uz next-intl. Uključiti kad dođe CMS i kad zatreba keširanje po tagovima.
2. **Middleware se u Next 16 zove `proxy.ts`** — next-intl middleware je u `src/proxy.ts`.
3. **shadcn/ui na Radix osnovi (preset nova)**, a ne Base UI, zbog `asChild` obrasca i zrelosti. Veličine dugmadi/inputa podignute na min. 44 px (h-11) direktno u `src/components/ui/*`. Labele "Close" prevedene ("Zatvori").
4. Shadcn je instalirao paket `cn`; zamijenjen standardnim `clsx` + `tailwind-merge` u `src/lib/utils.ts`. `next-themes` uklonjen — **samo svijetla tema** u draftu (brend prevoznika, manje posla na kontrastu).
5. **Koraci 1 i 2 su u jednom commitu**: header i footer čitaju poslovnice, linije i putovanja preko `data.ts`, pa skelet bez podataka ne bi bio buildabilan.
6. **Server-only `data.ts`**: sve funkcije su `async` i primaju `locale`, vraćaju već prevedene DTO objekte. Čiste funkcije za vozni red (`lineRunsOn`, `upcomingLineDates`, `normalize`) su u `src/lib/schedule.ts` da ih mogu koristiti i klijentske komponente (forma za kartu). Demo podaci se validiraju Zod shemama pri učitavanju — greška u podacima puca pri buildu.
7. **Prijevod sadržaja**: polja `{ bs, en?, de? }`; ako prijevod fali, prikazuje se bosanski (`tr()`/`trList()` u `data.ts`). UI poruke: `messages/en.json` i `de.json` se spajaju preko `bs.json`, pa ključ koji fali pada na bosanski umjesto da prikaže ime ključa.
8. **URL-ovi su na bosanskom u sva tri jezika** (`/en/linije`, `/de/putovanja`). Lokalizovani slugovi (`/en/lines`) su moguće kasnije preko `pathnames` u next-intl, ali komplikuju 301 preusmjerenja i dijeljenje linkova. `localeDetection` je isključen — jezik se bira samo u URL-u/prekidaču (dijaspora često ima njemački browser, a želi bosanski).
9. **Valuta**: cijene su u podacima uvijek u KM. EUR se računa na klijentu po fiksnom kursu 1,95583; izbor se pamti u localStorage. EUR iznos je informativan.
10. **Vrijeme "danas"** je po zoni Europe/Sarajevo. Prošli termini se ne prikazuju — računa se pri buildu/renderu.
11. **Model linije**: dodao sam polja koja nisu bila u specifikaciji a trebaju UI-ju: `aliases` (pretraga "Wien" → Beč), `coords` stanica (mapa), `dayOffsetOutbound/Inbound` (dolazak sljedeći dan, "+1"), `from` po smjeru, `discounts[].appliesTo/passenger` (izračun cijene u formi), `faq` po liniji, `popular`, `unverified`.
12. **Jedan polazak dnevno po smjeru** (`departureTime`), kako je u specifikaciji. Zenica–Sarajevo u stvarnosti vjerovatno ima više polazaka — model proširiti na `departureTimes[]` kad Biss dostavi red vožnje.
13. **Upiti iz formi**: jedna Server Action `submitInquiry(kind, payload)`; Resend ako postoje `RESEND_API_KEY` i `INQUIRY_EMAIL`, inače `data/inquiries.json` (u .gitignore) + log. Broj upita `BT-GGGG-NNNN` je redni broj iz fajla (u Resend režimu nasumičan dok ne dođe baza).
14. **Rate limit u memoriji** i za forme (8 / 10 min po IP-u) i za AI chat (20 / 10 min). U produkciji Upstash.

## Sadržaj

15. **Logo je privremeni SVG znak** ("B" u crvenom kvadratu + BISS TOURS). Originalni logo nije bio dostupan u vektoru.
16. **Fotografije**: Unsplash, svaka pregledana; alt tekst opisuje šta je stvarno na slici (npr. "alpsko jezero s čamcem", ne "Bled") da ne obmanjujemo.
17. **Rute i vremena međustanica** za sve linije osim polaska/povratka Sarajevo–Frankfurt su moja procjena po realnim putevima (Brod/Bregana/Karavanke/Walserberg, Macelj/Spielfeld, Izačić, Doljani). Sve označeno `// TODO: potvrditi s Biss`.
18. **Dvije linije za Pulu**: "Sarajevo–Pula" vodim preko Bihaća i Karlovca (unutrašnjost), "Sarajevo–Rijeka–Pula" obalom (Mostar–Split–Zadar–Rijeka) — da se razlikuju. Potvrditi stvarne rute.
19. **Advent u Ljubljani (69 KM, bez noćenja)**: 2 dana / 0 noćenja (polazak 04:00, povratak noćnom vožnjom) jer cijena od 69 KM ne može uključivati hotel.
20. **Uslovi otkaza** (standard za demo): do 30 dana 10%, 29–15 dana 30%, 14–8 dana 50%, 7–1 dan 80%, dan polaska/nedolazak 100%. Avans 40%, ostatak 7 dana prije (Grčka 14 dana). Ekskurzije: blaži uslovi, avans 30%.
21. **Dječja cijena putovanja "do 10 godina"**, a na liniji Frankfurt "do 11 godina" (sa starog sajta) — ostavljeno kako jeste, različita pravila.
22. **Ekskurzije nemaju termine** (dogovaraju se sa školom) i cijena je uvijek "na upit".
23. **Vozni park** (4 tipa, ukupno 40 vozila) i **Google recenzije** (4,7 / 412) su izmišljeni za demo.
24. **Brojevi licenci poslovnica** nisu bili poznati — `TODO-SA-0000` / `TODO-ZE-0000`.
