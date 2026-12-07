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

## UI i stranice

25. **/linije, /putovanja i /novosti su dinamičke** (čitaju `searchParams` na serveru, filteri su u URL-u i dijele se linkom). Detalji linija, putovanja i novosti su statički (`generateStaticParams`).
26. **Newsletter je samo u footeru**, ne i kao posebna sekcija na početnoj — bio bi dvaput jedan ispod drugog.
27. **Sticky panel za rezervaciju** na desktopu ima `max-height` i vlastiti scroll, jer forma s putnicima bude viša od ekrana pa dugme "Dalje" ne bi bilo dostupno.
28. **CSS varijabla `--sticky-bar`**: mobilna traka za rezervaciju upisuje svoju visinu, pa se plutajuće dugme AI asistenta podigne iznad nje.
29. **`@custom-variant dark` je vezan za klasu `.dark`** (koja se ne koristi), da sistemski tamni režim ne bi primijenio shadcn `dark:` stilove na svijetli sajt.
30. **Ekskurzije**: tabovi Osnovne/Srednje su na klijentu (oba sadržaja su u HTML-u radi SEO-a). "Zatraži ponudu" na kartici upisuje destinaciju i vrstu škole u formu ispod, bez ponovnog učitavanja. PDF programa je onemogućeno dugme "PDF uskoro" dok Biss ne dostavi fajlove.
31. **Kontakt**: "Sada otvoreno/zatvoreno" se računa u pregledniku po sarajevskom vremenu (server ne renderuje status, da keširan HTML ne laže). Linkovi "Pišite nam o ovome" upisuju `?tema=` i biraju temu u formi. Reklamacije idu na poseban broj 062 808 962 (sa starog sajta).
32. **Mape** su OpenStreetMap preko Leafleta, učitane tek na klijentu; rute na mapi linija su prave linije između stanica, ne stvarni put.
33. **YouTube na O nama** je link-kartica, ne ugrađeni iframe — nema kolačića trećih strana prije klika. ID promotivnog videa treba dobiti od Bissa.
34. **Pravni tekstovi** (/uslovi, /privatnost, /kolacici) su moj nacrt na bosanskom s jasnom oznakom "Nacrt teksta". En/de prikazuju bosanski tekst uz napomenu — pravne tekstove treba prevesti pravnik, ne mašina.
35. **Sačuvano**: lista se čita iz localStorage samo na klijentu (skeleton dok se ne učita); ako preglednik ne dozvoljava localStorage, prikazuje se upozorenje. Stranica je `noindex`.
36. **404**: svaka nepoznata adresa pod jezikom ide kroz `[...rest]` na lokalizovanu 404 s pretragom. Ako upit liči na grad s neke linije, pretraga vodi na /linije, inače na /putovanja.
37. **Fotografije ekskurzija za Mostar i Zagreb** su generičke (grupa, knjige) jer Unsplash nema provjerene fotografije tih mjesta koje sam mogao potvrditi — bolje generička nego pogrešna slika.

## AI asistent

38. **Vercel AI SDK 7** (`ai` 7.1, `@ai-sdk/anthropic` 4, `@ai-sdk/react` 4) kako traži specifikacija; model iz `ANTHROPIC_MODEL` (podrazumijevano `claude-sonnet-5-5`). Ne šaljem `temperature` ni prisilni `tool_choice` — Sonnet 5.5 ih odbija (400). `stopWhen: stepCountIs(6)`, `maxOutputTokens: 2000`.
39. **Alati vraćaju kompaktne podatke + relativne linkove** (`/putovanja/…`, `/en/linije/…`), čitaju samo preko `data.ts`. System prompt traži da uz svaku činjenicu ide link iz rezultata alata.
40. **Linkovi u odgovoru asistenta** se renderuju samo ako počinju sa `/` (stranice sajta) — model ne može ubaciti vanjski link. Markdown je minimalan vlastiti parser (linkovi, bold, kurziv, liste) umjesto biblioteke.
41. **Kartice** (putovanja, linije, poslovnice, potvrda upita) se crtaju iz `output` alata, ne iz teksta modela — cijene i datumi u kartici uvijek dolaze iz podataka.
42. **Demo režim** (bez `ANTHROPIC_API_KEY`): prepoznaje ključne riječi na bs/en/de i poziva iste alate preko `createUIMessageStream`, pa UI izgleda isto kao s modelom; odgovor je jasno označen kao demo.
43. **Panel se učitava tek na prvi klik** (`next/dynamic`), pa AI SDK ne ulazi u početni JS stranica. Razgovor ostaje dok korisnik navigira (komponenta je u layoutu), ali se ne čuva nakon osvježavanja stranice — namjerno, zbog privatnosti.
44. **Rate limit 20 poruka / 10 min po IP-u u memoriji**; na Vercelu s više instanci zamijeniti s `@upstash/ratelimit` (napomena u `src/lib/rate-limit.ts` i ruti).
45. **createInquiry** prolazi kroz istu `saveInquiry` funkciju kao forme (Resend ili `data/inquiries.json`), sa Zod validacijom imena i telefona. System prompt traži ime, telefon i potvrdu prije slanja.

## SEO, prevodi, završetak

46. **301 preusmjerenja** su u `src/lib/redirects.ts` sa `statusCode: 301`. Poznati slugovi idu na detalj, nepoznati na katalog s filterom (advent → `?vrsta=advent`, novembar/februar i `/aranzmani/<mjesec>/` → `?mjesec=N`). Stari URL-ovi sa završnom kosom crtom (`/sarajevo-frankfurt/`) prvo dobiju Nextov 308 na verziju bez kose crte, pa naš 301 — dva koraka, oba trajna; Google to prati bez gubitka. Stvarnu listu starih URL-ova treba izvući iz starog sitemapa i dopuniti `RENAMED_TRIPS`.
47. **OG slike**: putovanja koriste svoju fotografiju (1200×630 Unsplash crop), ostale stranice generisanu sliku s naslovom (`/api/og`), umjesto file-based `opengraph-image` koji bi pregazio slike putovanja.
48. **TravelAgency JSON-LD** (firma + poslovnice kao `department` s adresom, radnim vremenom i koordinatama) je na početnoj i kontaktu. `aggregateRating` se ne šalje dok su recenzije demo — lažna ocjena u strukturiranim podacima krši Google pravila.
49. **robots.txt** u demo režimu zabranjuje sve; u produkciji zabranjuje `/api/` i `/sacuvano`. Sitemap ima jedan unos po stranici s hreflang alternativama, bez putovanja koja nemaju budućih termina.
50. **Prevodi en/de** UI tekstova su mašinski (urađeni u ovom draftu, provjereni ključevi i ICU placeholderi). Sadržaj (putovanja, linije) ima en/de samo djelimično; ostalo pada na bosanski. Prije objave dati izvorni govornik da pregleda.
51. **Lighthouse (mobilni, produkcijski build)**: Accessibility 100, Best Practices 100; SEO niži samo zbog namjernog `noindex` u demo režimu i canonicala na `NEXT_PUBLIC_SITE_URL`. Performance nije mjeren alatom u ovom draftu.
52. **Screenshotovi** u `docs/screenshots/` su JPEG (sve stranice, desktop 1366 i mobilni 390), napravljeni Playwrightom nad produkcijskim buildom.

## Redizajn (povratna informacija: "previše AI generički", pretraga na vrh)

53. **Vizuelni pravac "peron i karta"** umjesto generičnog SaaS izgleda (Inter/Jakarta, zaobljene kartice, meke sjene, pilule s blurom, gradijent preko stock fotke). Novo: **Archivo** (varijabilna širina; naslovi suženi na 78% kao natpisi na stanici) + **IBM Plex Mono** za vremena, cijene i sitne oznake; radius 6px; kartice odvojene linijom, bez sjena i bez "podizanja" na hover; papirna pozadina `#f6f3ec`.
54. **Pretraga je prvo ispod headera**: puna Biss-crvena traka (boja autobusa), naslov + jezičci "Autobuska karta / Putovanje" zakačeni za bijelu "kartu" s poljima **Odakle ⇅ Dokle | Polazak | Povratak (neobavezno) | Putnici | Traži polaske**. Ispod: brzi linkovi na najtraženije relacije. Hero fotografija je uklonjena s vrha — pretraga je važnija od atmosfere.
55. **Isti obrazac pretrage** (`components/search/route-form.tsx`) je i na `/linije`. URL nosi `od, do, datum, povratak, putnika`; kartica linije ih prosljeđuje na stranicu linije, a forma za kartu se sama popuni (povratna karta + datum povratka ako je u ponudi, broj odraslih). Datum povratka koji nije poslije polaska se odbacuje.
56. **Tamnoplava traka s činjenicama** (od 1991., 40 autobusa, ISO, UTA, Google ocjena) odmah ispod crvene — kao pruge na autobusu — umjesto pločica s ikonicama.
57. **"Peronska tabla" Redovni polasci** (tamna, jantarna vremena, dani u sedmici, cijena od) zamjenjuje mrežu kartica popularnih linija na početnoj. Prikazuje sedmični red vožnje, ne "danas", da statična stranica ne zastari.
58. **Kartica linije = karta s kuponom**: cijena desno, odvojena isprekidanom perforacijom; kartica putovanja ima isprekidanu liniju iznad cijene. Naslovi sekcija imaju debelu liniju iznad (signalizacija), zaglavlja podstranica crvenu liniju ispod, footer crvenu liniju iznad.

## Redizajn 2 (povratna informacija: slika kao pozadina, bs+en, stari logo, moderniji izgled)

59. **Samo bs i en.** Njemački je izbačen iz routinga i poruka (`messages/de.json` obrisan); `/de` i `/de/*` vode 301 na engleske adrese. `de` polja u sadržaju ostaju (ne smetaju, a lako se vrati).
60. **Originalni logo** (PNG sa starog sajta, `public/images/biss/logo.png`) u headeru, meniju i footeru (u footeru na bijeloj pločici); favicon je njihov stari (`src/app/icon.png`). TODO: tražiti logo u SVG-u.
61. **Hero = fotografija Biss autobusa kao pozadina** (`public/images/biss/bus-more.jpg`, sa starog sajta) s tamnim overlayom gore (tekst) i dole (pretraga), sredina čista da se vidi autobus. Na telefonu je slika gornja traka, pa autobus ostaje vidljiv iznad pretrage. Pretraga Odakle/Dokle/Polazak/Povratak/Putnici je ostala ista.
62. **Slogan „Putovanja koja se pamte”** (njihov, sa starih plakata) u script fontu Kaushan Script; en: „Journeys to remember”. SEO naslov stranice ostaje opisni.
63. **Fontovi**: Montserrat za naslove, Work Sans za tekst (umjesto Archivo + IBM Plex Mono). Radius 10px, kartice zaobljenije, mekši hover.
64. **Redovni polasci**: umjesto tamne "peronske table" — kartice po liniji (vrijeme u crvenom bloku, trasa polazište ●···trajanje···● odredište, dani kao kružići, cijena + strelica), dvije kolone na desktopu.
65. **Kalendar putovanja po mjesecima**: foto-kartice od tekućeg mjeseca naprijed (najbliži mjesec velik), broj putovanja, destinacije i cijena od; naslovne slike se ne ponavljaju; ostali mjeseci kao linkovi ispod.
66. **AI asistent**: alat `searchTrips` dobio `category` (advent, nova-godina, shopping, vikend, visednevno, ljeto). Demo režim prvo prepoznaje vrstu putovanja, mjesec (bs padeži) i destinaciju, a tek onda opštu riječ "putovanja" — ranije je „koja putovanja imate za novu godinu” vraćalo advent. Kad nema rezultata, kaže to i nudi Viber.
67. **Plakati linija sa starog sajta** (Frankfurt, Beč, Linz, Pula) nisu fotografije pa nisu korišteni, ali imaju stvarni red vožnje: Frankfurt se poklapa s demo podacima; **Beč** (radnim danima 06:00 + subota 18:30), **Linz** (nedjeljom 06:00, povratak četvrtkom 16:45) i **Pula** (sri/čet/ned 16:00, povratak pon/sri/pet 14:30) se NE poklapaju — demo podaci ostavljeni, za potvrdu s Biss.
68. **Red vožnje Beč, Linz, Pula ispravljen po plakatima** (zamjenjuje "demo ostavljen" iz odluke 67). Beč: radnim danima 06:00, Maribor 15:23, Graz 16:34, Beč 19:40; subotnji polazak u 18:30 je u FAQ-u linije jer model ima jedno vrijeme po smjeru. Linz: nedjeljom 06:00, povratak četvrtkom 16:45, nova trasa preko Leobena (17:15), Liezena (18:10) i Steyra (19:20). Pula: trasa promijenjena na Zagreb – Rijeka – Pula, sri/čet/ned 16:00, povratak pon/sri/pet 14:30, Zagreb 23:55, Rijeka 02:50, Pula 04:30. Međustanice koje plakat ne navodi, dolazak u Linz, cijeli povratak iz Beča i cijene ostaju procjena (`TODO: potvrditi s Biss` u `lines.ts`).

## Redizajn 3 (oštre ivice, slogan u sredini, Redovni polasci, O nama)

69. **Oštre ivice**: `--radius: 0` u `globals.css` (svi `rounded-*` tokeni idu na 0), pilule i dugmad bez `rounded-full`. Probno, na zahtjev; zaobljenje se vraća jednom vrijednošću (npr. `0.625rem`).
70. **Slogan u sredini hero-a**: blok slogana je vertikalno centriran na slici (desktop), pretraga ostaje na dnu; blagi radijalni overlay iza teksta umjesto jakog gornjeg.
71. **Redovni polasci (3. pokušaj)**: lijevo panel s fotografijom Biss autobusa noću (naslov, broj linija i zemalja, CTA "Sve linije"), desno pregledan red vožnje kao lista — vrijeme, odredište + trasa i trajanje, 7 kvadratića za dane, cijena od, strelica. Zamjenjuje kartice iz odluke 64.
72. **Sekcija O nama** na početnoj (prije recenzija): kratak tekst, brojke (godine od 1991, ~40 autobusa — TODO potvrditi, 2 poslovnice, ISO 9001), fotografija flote, link na /o-nama. Razmak iznad Ekskurzija smanjen.
73. **Hero tekst lijevo poravnat**, vertikalno između navigacije i pretrage, malo bliže pretrazi; overlay pomjeren ulijevo iza teksta. Jezičci pretrage: aktivni plavi s bijelim tekstom, neaktivni bijeli s plavim. **Probne varijante oblika** za poređenje: `?stil=oblo` (zaobljeno, radius 0.625rem), `?stil=koso` (nakošena dugmad, jezičci, oznake i kartice preko `clip-path`, naslovi u kurzivu), bez parametra ili `?stil=ostro` = oštre ivice. Izbor se pamti po tabu (sessionStorage). Kad klijent odabere, varijantu ugraditi i izbaciti mehanizam iz `layout.tsx`/`globals.css`.
74. **Odabrane oštre ivice** (klijent, nakon poređenja tri taba). Probni mehanizam `?stil=` iz odluke 73 je izbačen (skripta u `layout.tsx`, CSS varijante, `kos` klase, Montserrat italic).
