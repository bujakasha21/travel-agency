import type { BusType, FaqItem, NewsPost, Review } from "@/lib/schemas";
import { img } from "./images";

export const faq: FaqItem[] = [
  {
    id: "kupovina-karte",
    topic: "karte",
    q: {
      bs: "Kako mogu kupiti autobusku kartu?",
      en: "How can I buy a bus ticket?",
      de: "Wie kann ich ein Busticket kaufen?",
    },
    a: {
      bs: "U poslovnicama u Sarajevu i Zenici, telefonom ili slanjem rezervacije preko stranice linije. Kartu plaćate u poslovnici ili uplatom na račun, a online plaćanje uvodimo uskoro.",
      en: "At our offices in Sarajevo and Zenica, by phone, or by sending a booking request from the line page. Pay at the office or by bank transfer; online payment is coming soon.",
      de: "In unseren Büros in Sarajevo und Zenica, telefonisch oder per Buchungsanfrage auf der Linienseite. Bezahlung im Büro oder per Überweisung; Online-Zahlung folgt bald.",
    },
  },
  {
    id: "promjena-datuma",
    topic: "karte",
    q: {
      bs: "Mogu li promijeniti datum putovanja?",
      en: "Can I change my travel date?",
      de: "Kann ich mein Reisedatum ändern?",
    },
    a: {
      bs: "Da, najkasnije 24 sata prije polaska, bez naknade ako ima slobodnih mjesta. Povratnu kartu bez datuma rezervišete najmanje 3 dana unaprijed.",
      en: "Yes, up to 24 hours before departure, free of charge if seats are available. Open return tickets must be booked at least 3 days in advance.",
      de: "Ja, bis 24 Stunden vor Abfahrt, kostenlos bei freien Plätzen. Offene Rückfahrten mindestens 3 Tage vorher buchen.",
    },
  },
  {
    id: "prtljag",
    topic: "prtljag",
    q: {
      bs: "Koliko prtljaga smijem ponijeti?",
      en: "How much luggage can I take?",
      de: "Wie viel Gepäck darf ich mitnehmen?",
    },
    a: {
      bs: "Pravila se razlikuju po liniji i navedena su na stranici svake linije. Na putovanjima: jedan kofer do 20 kg i ručna torba.",
      en: "Rules differ by line and are listed on each line page. On trips: one suitcase up to 20 kg plus hand luggage.",
      de: "Die Regeln unterscheiden sich je nach Linie und stehen auf jeder Linienseite. Bei Reisen: ein Koffer bis 20 kg plus Handgepäck.",
    },
  },
  {
    id: "rezervacija-putovanja",
    topic: "putovanja",
    q: { bs: "Kako rezervisati putovanje?", en: "How do I book a trip?", de: "Wie buche ich eine Reise?" },
    a: {
      bs: "Izaberite termin i mjesto ukrcaja na stranici putovanja i pošaljite rezervaciju. Javljamo se u roku od 24 sata radnim danom. Rezervacija je potvrđena uplatom avansa od 40%.",
      en: "Choose a date and pick-up point on the trip page and send the booking. We reply within 24 hours on working days. The booking is confirmed with a 40% deposit.",
      de: "Wählen Sie Termin und Zustiegsort auf der Reiseseite und senden Sie die Buchung. Antwort innerhalb von 24 Stunden an Werktagen. Bestätigung mit 40 % Anzahlung.",
    },
  },
  {
    id: "minimalan-broj",
    topic: "putovanja",
    q: {
      bs: "Šta ako se putovanje ne popuni?",
      en: "What if a trip doesn't fill up?",
      de: "Was, wenn eine Reise nicht ausgebucht wird?",
    },
    a: {
      bs: "Putovanja se realizuju uz najmanje 40 putnika. Ako se grupa ne popuni, javljamo najkasnije 5 dana prije polaska i vraćamo cijeli uplaćeni iznos ili nudimo drugi termin.",
      en: "Trips run with at least 40 passengers. If not, we tell you at least 5 days before departure and refund in full or offer another date.",
      de: "Reisen finden ab 40 Teilnehmern statt. Andernfalls informieren wir spätestens 5 Tage vorher und erstatten den vollen Betrag oder bieten einen anderen Termin an.",
    },
  },
  {
    id: "placanje",
    topic: "placanje",
    q: { bs: "Kako se plaća putovanje?", en: "How do I pay for a trip?", de: "Wie bezahle ich eine Reise?" },
    a: {
      bs: "Avans 40% pri rezervaciji, ostatak najkasnije 7 dana prije polaska. Gotovinom ili karticom u poslovnici, ili uplatom na račun.",
      en: "40% deposit at booking, the balance no later than 7 days before departure. Cash or card at the office, or bank transfer.",
      de: "40 % Anzahlung bei Buchung, der Rest spätestens 7 Tage vor Abfahrt. Bar oder mit Karte im Büro oder per Überweisung.",
    },
  },
  {
    id: "otkaz",
    topic: "placanje",
    q: {
      bs: "Koji su uslovi otkaza?",
      en: "What are the cancellation terms?",
      de: "Wie sind die Stornobedingungen?",
    },
    a: {
      bs: "Do 30 dana prije polaska zadržavamo 10%, 29–15 dana 30%, 14–8 dana 50%, 7–1 dan 80%, a na dan polaska ili kod nedolaska 100% cijene. Tačni uslovi su navedeni na svakom putovanju.",
      en: "Up to 30 days before departure we keep 10%, 29–15 days 30%, 14–8 days 50%, 7–1 days 80%, and 100% on the day of departure or no-show. Exact terms are on each trip page.",
      de: "Bis 30 Tage vor Abfahrt 10 %, 29–15 Tage 30 %, 14–8 Tage 50 %, 7–1 Tage 80 %, am Abfahrtstag oder bei Nichterscheinen 100 %. Genaue Bedingungen auf jeder Reiseseite.",
    },
  },
  {
    id: "ekskurzije-ponuda",
    topic: "ekskurzije",
    q: {
      bs: "Koliko brzo dobijamo ponudu za ekskurziju?",
      en: "How quickly do we get a school trip quote?",
      de: "Wie schnell erhalten wir ein Angebot für eine Klassenfahrt?",
    },
    a: {
      bs: "U roku od 24 sata radnim danom. Ponuda sadrži program, cijenu po učeniku, broj besplatnih mjesta za nastavnike i uslove plaćanja u ratama.",
      en: "Within 24 hours on working days. The quote includes the programme, price per student, free places for teachers and instalment terms.",
      de: "Innerhalb von 24 Stunden an Werktagen, mit Programm, Preis pro Schüler, Freiplätzen für Lehrkräfte und Ratenzahlung.",
    },
  },
  {
    id: "osiguranje",
    topic: "opste",
    q: {
      bs: "Da li je putno osiguranje uključeno?",
      en: "Is travel insurance included?",
      de: "Ist eine Reiseversicherung inbegriffen?",
    },
    a: {
      bs: "Na putovanjima nije uključeno — putno zdravstveno osiguranje možete kupiti kod nas za 2 KM po danu. Na ekskurzijama je uključeno.",
      en: "Not on trips — you can buy travel health insurance from us for 2 KM per day. It is included on school trips.",
      de: "Bei Reisen nicht — eine Reisekrankenversicherung erhalten Sie bei uns für 2 KM pro Tag. Bei Klassenfahrten inbegriffen.",
    },
  },
  {
    id: "djeca-sama",
    topic: "opste",
    q: {
      bs: "Mogu li djeca putovati sama?",
      en: "Can children travel alone?",
      de: "Dürfen Kinder allein reisen?",
    },
    a: {
      bs: "Djeca do 14 godina putuju samo uz pratnju odrasle osobe. Maloljetnici od 14 do 18 godina mogu putovati uz saglasnost roditelja ovjerenu kod notara.",
      en: "Children under 14 travel only with an adult. Minors aged 14–18 may travel with notarised parental consent.",
      de: "Kinder unter 14 reisen nur in Begleitung Erwachsener. Jugendliche von 14 bis 18 mit notariell beglaubigter Einverständniserklärung.",
    },
  },
];

export const news: NewsPost[] = [
  {
    slug: "zimski-red-voznje-2026",
    date: "2026-11-28",
    category: "linije",
    title: {
      bs: "Zimski red vožnje na liniji Sarajevo–Frankfurt",
      en: "Winter timetable on the Sarajevo–Frankfurt line",
      de: "Winterfahrplan der Linie Sarajevo–Frankfurt",
    },
    excerpt: {
      bs: "Od 1. decembra polasci iz Sarajeva srijedom, četvrtkom i subotom u 10:00.",
      en: "From 1 December, departures from Sarajevo on Wednesdays, Thursdays and Saturdays at 10:00.",
      de: "Ab 1. Dezember Abfahrten ab Sarajevo mittwochs, donnerstags und samstags um 10:00 Uhr.",
    },
    body: {
      bs: [
        "Od 1. decembra 2026. linija Sarajevo–Frankfurt vozi po zimskom redu vožnje. Polasci iz Sarajeva su srijedom, četvrtkom i subotom u 10:00, a iz Frankfurta četvrtkom, petkom i nedjeljom u 20:40.",
        "Za praznike očekujemo veliku gužvu, pa savjetujemo da karte rezervišete na vrijeme. Karte se prodaju do 30 dana unaprijed.",
        "Zbog novog sistema ulaska/izlaska EU (EES) na granicama računajte na duža zadržavanja.",
      ],
      en: [
        "From 1 December 2026 the Sarajevo–Frankfurt line runs on the winter timetable. Departures from Sarajevo on Wednesdays, Thursdays and Saturdays at 10:00, and from Frankfurt on Thursdays, Fridays and Sundays at 20:40.",
        "We expect heavy demand over the holidays, so please book early. Tickets are sold up to 30 days in advance.",
        "Because of the new EU Entry/Exit System (EES), expect longer stops at borders.",
      ],
    },
    image: img.busDusk,
  },
  {
    slug: "advent-2026-termini",
    date: "2026-11-15",
    category: "ponude",
    title: {
      bs: "Advent 2026: Ljubljana, Zagreb, Budimpešta i Villach",
      en: "Advent 2026: Ljubljana, Zagreb, Budapest and Villach",
      de: "Advent 2026: Ljubljana, Zagreb, Budapest und Villach",
    },
    excerpt: {
      bs: "Objavljeni su svi decembarski termini. Advent u Ljubljani od 69 KM.",
      en: "All December dates are out. Advent in Ljubljana from 69 KM.",
      de: "Alle Dezembertermine sind online. Advent in Ljubljana ab 69 KM.",
    },
    body: {
      bs: [
        "Objavili smo sve adventske termine za decembar 2026: Ljubljana (11. i 18. 12.), Zagreb jednodnevni i dvodnevni, Budimpešta s dva noćenja i novi Villach s Klagenfurtom.",
        "Polasci su iz Sarajeva u 04:00, s ukrcajem u Visokom, Kaknju, Zenici i Doboju.",
      ],
      en: [
        "All Advent dates for December 2026 are out: Ljubljana (11 and 18 Dec), Zagreb day and two-day trips, Budapest with two nights and the new Villach and Klagenfurt trip.",
        "Departures from Sarajevo at 04:00 with pick-ups in Visoko, Kakanj, Zenica and Doboj.",
      ],
    },
    image: img.xmasTree,
  },
  {
    slug: "novi-autobusi-2026",
    date: "2026-10-02",
    category: "firma",
    title: {
      bs: "Dva nova autobusa u voznom parku",
      en: "Two new coaches join the fleet",
      de: "Zwei neue Reisebusse in der Flotte",
    },
    excerpt: {
      bs: "Na međunarodnim linijama od oktobra voze dva nova autobusa sa USB punjačima na svakom sjedištu.",
      en: "Since October, two new coaches with USB chargers at every seat run on our international lines.",
      de: "Seit Oktober fahren zwei neue Busse mit USB-Ladebuchsen an jedem Sitz auf unseren internationalen Linien.",
    },
    body: {
      bs: [
        "Vozni park smo obnovili s dva nova turistička autobusa. Imaju USB punjače na svakom sjedištu, veći razmak između sjedišta i WC.",
        "Voze na linijama prema Njemačkoj i Švedskoj.", // TODO: potvrditi s Biss
      ],
      en: [
        "We have renewed the fleet with two new touring coaches featuring USB chargers at every seat, more legroom and a WC.",
        "They run on the lines to Germany and Sweden.",
      ],
    },
    image: img.busFront,
  },
  {
    slug: "ekskurzije-2027-prijave",
    date: "2026-09-20",
    category: "ponude",
    title: {
      bs: "Ekskurzije 2027: rani upiti za proljeće",
      en: "School trips 2027: early requests for spring",
      de: "Klassenfahrten 2027: frühe Anfragen für den Frühling",
    },
    excerpt: {
      bs: "Škole koje pošalju upit do 31. decembra dobijaju fiksnu cijenu za april i maj 2027.",
      en: "Schools that send a request by 31 December get a fixed price for April and May 2027.",
      de: "Schulen, die bis 31. Dezember anfragen, erhalten einen Festpreis für April und Mai 2027.",
    },
    body: {
      bs: [
        "Proljetni termini za ekskurzije se brzo popunjavaju. Škole koje pošalju upit do 31. decembra 2026. dobijaju fiksnu cijenu za april i maj 2027.",
        "Upit možete poslati preko stranice Ekskurzije — ponudu šaljemo u roku od 24 sata radnim danom.",
      ],
      en: [
        "Spring school trip dates fill up quickly. Schools that send a request by 31 December 2026 get a fixed price for April and May 2027.",
        "Send your request from the School trips page — we reply within 24 hours on working days.",
      ],
    },
    image: img.groupHikers,
  },
];

// TODO: potvrditi s Biss — prave Google recenzije (ime, tekst i ocjena uz dozvolu ili preko Google API-ja).
export const reviews: Review[] = [
  {
    id: "r1",
    name: "Amra H.",
    rating: 5,
    text: "Advent u Ljubljani je bio savršeno organizovan. Pratilac je sve objasnio, autobus čist i topao.",
    source: "google",
    office: "sarajevo",
    date: "2025-12-15",
  },
  {
    id: "r2",
    name: "Edin M.",
    rating: 5,
    text: "Godinama putujem s Bissom za Njemačku. Uvijek na vrijeme, vozači ljubazni.",
    source: "google",
    office: "zenica",
    date: "2026-03-02",
  },
  {
    id: "r3",
    name: "Selma K.",
    rating: 4,
    text: "Ekskurzija u Prag za maturante prošla bez problema. Malo duže čekanje na granici, ali to nije do njih.",
    source: "google",
    office: "zenica",
    date: "2026-05-20",
  },
  {
    id: "r4",
    name: "Mirza B.",
    rating: 5,
    text: "Brz odgovor na Viberu, karta rezervisana za pet minuta.",
    source: "google",
    office: "sarajevo",
    date: "2026-08-11",
  },
  {
    id: "r5",
    name: "Lejla T.",
    rating: 5,
    text: "Budimpešta za Novu godinu — hotel odličan, program taman koliko treba.",
    source: "google",
    office: "sarajevo",
    date: "2026-01-05",
  },
  {
    id: "r6",
    name: "Haris Đ.",
    rating: 4,
    text: "Najam autobusa za svadbu, sve po dogovoru i cijena fer.",
    source: "google",
    office: "zenica",
    date: "2026-06-30",
  },
];

/** Prosjek i broj Google recenzija za traku povjerenja. TODO: potvrditi s Biss / Google Places API */
export const googleRating = { rating: 4.7, count: 412 };

export const fleet: BusType[] = [
  {
    id: "minibus",
    name: "Mercedes-Benz Sprinter",
    seats: 19,
    count: 4,
    features: ["ac", "usb", "luggage"],
    image: img.busFront,
  },
  {
    id: "midi",
    name: "Iveco Crossway",
    seats: 35,
    count: 6,
    features: ["ac", "reclining", "luggage"],
    image: img.busDusk,
  },
  {
    id: "coach",
    name: "Setra ComfortClass",
    seats: 50,
    count: 24,
    features: ["ac", "wc", "tv", "usb", "reclining", "luggage"],
    image: img.busDusk,
  },
  {
    id: "double",
    name: "Setra TopClass (na sprat)",
    seats: 78,
    count: 6,
    features: ["ac", "wc", "tv", "usb", "coffee", "luggage"],
    image: img.busDoubleDecker,
  },
]; // TODO: potvrditi s Biss — stvarni tipovi i broj vozila (ukupno 40)
