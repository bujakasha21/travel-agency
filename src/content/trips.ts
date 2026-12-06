import type { Trip } from "@/lib/schemas";
import { img } from "./images";

/*
 * Putovanja. Program po danima je usklađen s trajanjem i terminima
 * (durationDays = broj dana u programu, termin = datum prvog dana).
 * TODO: potvrditi s Biss — sve cijene osim "Advent u Ljubljani od 69 KM", i sva slobodna mjesta.
 */

/* ------------------------------- Zajednički blokovi ------------------------------- */

const bus = {
  bs: "Prevoz turističkim autobusom (TV, WC, klima)",
  en: "Travel by touring coach (TV, WC, air conditioning)",
};
const guide = { bs: "Pratilac Biss Toursa tokom putovanja", en: "Biss Tours escort throughout the trip" };
const organisation = { bs: "Organizacija putovanja", en: "Trip organisation" };

const included = (...extra: { bs: string; en: string }[]) => ({
  bs: [bus.bs, guide.bs, ...extra.map((e) => e.bs), organisation.bs],
  en: [bus.en, guide.en, ...extra.map((e) => e.en), organisation.en],
});

const excluded = (...extra: { bs: string; en: string }[]) => ({
  bs: [
    "Putno zdravstveno osiguranje (2 KM po danu)",
    "Fakultativni izleti i ulaznice",
    ...extra.map((e) => e.bs),
  ],
  en: [
    "Travel health insurance (2 KM per day)",
    "Optional excursions and entrance fees",
    ...extra.map((e) => e.en),
  ],
});

const docsEU = {
  bs: "Važeći biometrijski pasoš (najmanje 3 mjeseca nakon povratka). Za maloljetnike bez roditelja: saglasnost ovjerena kod notara. Na granici EU uzimaju se otisci prstiju i fotografija (sistem EES).",
  en: "Valid biometric passport (at least 3 months beyond return). Minors travelling without parents need notarised parental consent. Fingerprints and a photo are taken at the EU border (EES).",
  de: "Gültiger biometrischer Reisepass (mindestens 3 Monate über die Rückkehr hinaus). Minderjährige ohne Eltern benötigen eine notariell beglaubigte Einverständniserklärung. An der EU-Grenze werden Fingerabdrücke und ein Foto erfasst (EES).",
};

/** Standardni uslovi otkaza: "do X dana prije polaska" → % cijene. */
const cancellation = [
  { daysBefore: 30, percent: 10 },
  { daysBefore: 15, percent: 30 },
  { daysBefore: 8, percent: 50 },
  { daysBefore: 1, percent: 80 },
  { daysBefore: 0, percent: 100 },
];

/** Ukrcaj za polaske prema sjeveru (Hrvatska, Slovenija, Austrija, Mađarska). */
const pickupNorth = [
  { city: "Sarajevo", time: "04:00", place: "Autobuska stanica Sarajevo" },
  { city: "Visoko", time: "04:30", place: "Benzinska pumpa Energopetrol" },
  { city: "Kakanj", time: "04:50", place: "Autobuska stanica" },
  { city: "Zenica", time: "05:15", place: "Školska 10 (poslovnica)" },
  { city: "Doboj", time: "06:30", place: "Autobuska stanica" },
];

const prices = (adult: number, child: number) => [
  { key: "adult", label: { bs: "Odrasli", en: "Adults", de: "Erwachsene" }, amount: adult },
  {
    key: "child",
    label: { bs: "Djeca do 10 godina", en: "Children under 10", de: "Kinder bis 10 Jahre" },
    amount: child,
  },
];

/* ---------------------------------- Putovanja ---------------------------------- */

export const trips: Trip[] = [
  {
    slug: "advent-u-ljubljani",
    category: "advent",
    title: { bs: "Advent u Ljubljani", en: "Advent in Ljubljana", de: "Advent in Ljubljana" },
    summary: {
      bs: "Najljepše okićen grad regije: Prešernov trg, Tromostovlje i kuhano vino uz Ljubljanicu. Povratak noćnom vožnjom.",
      en: "The most beautifully decorated city in the region: Prešeren Square, the Triple Bridge and mulled wine by the river. Overnight return.",
      de: "Die am schönsten geschmückte Stadt der Region: Prešeren-Platz, Drei Brücken und Glühwein am Fluss. Rückfahrt über Nacht.",
    },
    months: [12],
    destinations: ["Ljubljana"],
    durationDays: 2,
    nights: 0,
    departures: [
      { date: "2026-12-11", seatsTotal: 50, seatsLeft: 6, status: "open" }, // TODO: potvrditi s Biss
      { date: "2026-12-18", seatsTotal: 50, seatsLeft: 14, status: "confirmed" }, // TODO: potvrditi s Biss
    ],
    pickupPoints: pickupNorth,
    priceFrom: 69,
    prices: prices(69, 59), // dječja cijena: TODO: potvrditi s Biss
    included: included(),
    excluded: excluded(),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i adventska Ljubljana", en: "Departure and Advent Ljubljana" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Pauze po potrebi. Dolazak u Ljubljanu oko 13:00 i šetnja s pratiocem: Prešernov trg, Tromostovlje, Zmajski most i tržnica. Slobodno vrijeme na adventskim sajmovima uz Ljubljanicu. Fakultativno: uspinjača do Ljubljanskog dvorca. Polazak nazad u 22:00.",
          en: "Departure 04:00 from Sarajevo with pick-ups along the way. Arrival in Ljubljana around 13:00 and a walk with the escort: Prešeren Square, the Triple Bridge, Dragon Bridge and the market. Free time at the Advent fairs. Optional: funicular to Ljubljana Castle. Return departure 22:00.",
        },
      },
      {
        day: 2,
        title: { bs: "Dolazak kući", en: "Arrival home" },
        description: {
          bs: "Noćna vožnja s pauzama. Dolazak u Doboj oko 04:30, Zenicu oko 05:45 i Sarajevo oko 07:00.",
          en: "Overnight drive with breaks. Arrival in Doboj around 04:30, Zenica around 05:45 and Sarajevo around 07:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.xmasTree, img.xmasLights, img.xmasWreath],
    badges: ["hot"],
    featured: true,
  },
  {
    slug: "advent-u-zagrebu-jednodnevni",
    category: "advent",
    title: {
      bs: "Advent u Zagrebu — jednodnevni",
      en: "Advent in Zagreb — day trip",
      de: "Advent in Zagreb — Tagesausflug",
    },
    summary: {
      bs: "Najbliži veliki advent: Zrinjevac, Gornji grad i Fuliranje na Strossmayerovom šetalištu. Isti dan nazad.",
      en: "The nearest big Advent: Zrinjevac, the Upper Town and the Strossmayer promenade. Back the same night.",
      de: "Der nächstgelegene große Advent: Zrinjevac, Oberstadt und Strossmayer-Promenade. Rückkehr in derselben Nacht.",
    },
    months: [12],
    destinations: ["Zagreb"],
    durationDays: 1,
    nights: 0,
    departures: [
      { date: "2026-12-12", seatsTotal: 50, seatsLeft: 0, status: "soldout" },
      { date: "2026-12-13", seatsTotal: 50, seatsLeft: 22, status: "confirmed" },
      { date: "2026-12-19", seatsTotal: 50, seatsLeft: 31, status: "open" },
      { date: "2026-12-20", seatsTotal: 50, seatsLeft: 38, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 55,
    prices: prices(55, 45), // TODO: potvrditi s Biss
    included: included(),
    excluded: excluded(),
    program: [
      {
        day: 1,
        title: { bs: "Zagreb u adventu", en: "Zagreb at Advent" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Dolazak u Zagreb oko 11:00. Šetnja s pratiocem: Trg bana Jelačića, Katedrala, Kamenita vrata, Gornji grad i Zrinjevac. Slobodno vrijeme za adventske kućice i klizalište na Tomislavcu. Polazak nazad u 20:00, dolazak u Sarajevo oko 03:00.",
          en: "Departure 04:00 from Sarajevo with pick-ups. Arrival in Zagreb around 11:00. Walk with the escort: Ban Jelačić Square, the Cathedral, Stone Gate, Upper Town and Zrinjevac. Free time for the Advent stalls and the ice rink. Return departure 20:00, arrival in Sarajevo around 03:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.xmasLights, img.xmasTree],
    badges: [],
    featured: false,
  },
  {
    slug: "advent-u-zagrebu-dvodnevni",
    category: "advent",
    title: {
      bs: "Advent u Zagrebu — 2 dana",
      en: "Advent in Zagreb — 2 days",
      de: "Advent in Zagreb — 2 Tage",
    },
    summary: {
      bs: "Advent bez žurbe: noćenje s doručkom u hotelu u centru, večer na Gornjem gradu i slobodno jutro za kupovinu.",
      en: "Advent without the rush: a night with breakfast in a central hotel, an evening in the Upper Town and a free morning for shopping.",
      de: "Advent ohne Eile: Übernachtung mit Frühstück im Zentrum, ein Abend in der Oberstadt und ein freier Vormittag zum Einkaufen.",
    },
    months: [12],
    destinations: ["Zagreb"],
    durationDays: 2,
    nights: 1,
    departures: [
      { date: "2026-12-12", seatsTotal: 50, seatsLeft: 4, status: "confirmed" },
      { date: "2026-12-19", seatsTotal: 50, seatsLeft: 27, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 179,
    prices: [
      ...prices(179, 139),
      {
        key: "single",
        label: {
          bs: "Doplata za jednokrevetnu sobu",
          en: "Single room supplement",
          de: "Einzelzimmerzuschlag",
        },
        amount: 60,
      },
    ], // TODO: potvrditi s Biss
    included: included({
      bs: "1 noćenje s doručkom u hotelu 3* u centru",
      en: "1 night with breakfast in a central 3* hotel",
    }),
    excluded: excluded({ bs: "Boravišna taksa (oko 3 KM po noći)", en: "City tax (about 3 KM per night)" }),
    program: [
      {
        day: 1,
        title: { bs: "Polazak, razgled i advent navečer", en: "Departure, sightseeing and Advent evening" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Dolazak u Zagreb oko 11:00 i razgled grada s pratiocem. Smještaj u hotel od 14:00. Navečer adventski Gornji grad, Strossmayerovo šetalište i Zrinjevac.",
          en: "Departure 04:00 from Sarajevo with pick-ups. Arrival in Zagreb around 11:00 and a city tour with the escort. Hotel check-in from 14:00. In the evening: Advent in the Upper Town, Strossmayer promenade and Zrinjevac.",
        },
      },
      {
        day: 2,
        title: { bs: "Slobodno jutro i povratak", en: "Free morning and return" },
        description: {
          bs: "Doručak i odjava iz hotela. Slobodno vrijeme za kupovinu (Ilica, Arena Centar uz doplatu prevoza). Polazak nazad u 16:00, dolazak u Sarajevo oko 23:00.",
          en: "Breakfast and check-out. Free time for shopping. Return departure 16:00, arrival in Sarajevo around 23:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.xmasWreath, img.hotelRoom, img.xmasLights],
    badges: ["posljednja-mjesta"],
    featured: true,
  },
  {
    slug: "advent-u-budimpesti",
    category: "advent",
    title: { bs: "Advent u Budimpešti", en: "Advent in Budapest", de: "Advent in Budapest" },
    summary: {
      bs: "Adventski sajam na Vörösmarty trgu, bazilika sv. Stjepana i Dunav noću. Dva noćenja u hotelu 4*.",
      en: "The Vörösmarty Square Christmas market, St Stephen's Basilica and the Danube at night. Two nights in a 4* hotel.",
      de: "Weihnachtsmarkt am Vörösmarty-Platz, Stephansbasilika und die Donau bei Nacht. Zwei Nächte im 4*-Hotel.",
    },
    months: [12],
    destinations: ["Budimpešta"],
    durationDays: 3,
    nights: 2,
    departures: [
      { date: "2026-12-11", seatsTotal: 50, seatsLeft: 9, status: "confirmed" },
      { date: "2026-12-18", seatsTotal: 50, seatsLeft: 20, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 289,
    prices: [
      ...prices(289, 229),
      {
        key: "single",
        label: {
          bs: "Doplata za jednokrevetnu sobu",
          en: "Single room supplement",
          de: "Einzelzimmerzuschlag",
        },
        amount: 110,
      },
    ], // TODO: potvrditi s Biss
    included: included({
      bs: "2 noćenja s doručkom u hotelu 4*",
      en: "2 nights with breakfast in a 4* hotel",
    }),
    excluded: excluded(
      { bs: "Krstarenje Dunavom (oko 40 KM)", en: "Danube cruise (about 40 KM)" },
      { bs: "Boravišna taksa", en: "City tax" },
    ),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i dolazak u Budimpeštu", en: "Departure and arrival in Budapest" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput, vožnja preko Osijeka. Dolazak u Budimpeštu oko 14:00 i smještaj u hotel. Navečer šetnja do adventskog sajma na Vörösmarty trgu.",
          en: "Departure 04:00 from Sarajevo with pick-ups, via Osijek. Arrival in Budapest around 14:00 and hotel check-in. Evening walk to the Vörösmarty Square market.",
        },
      },
      {
        day: 2,
        title: { bs: "Budim i Pešta", en: "Buda and Pest" },
        description: {
          bs: "Doručak. Razgled s lokalnim vodičem: Ribarska tvrđava, crkva sv. Matije, Trg heroja, Andrássyjeva avenija i parlament. Popodne slobodno. Fakultativno navečer krstarenje Dunavom.",
          en: "Breakfast. Tour with a local guide: Fisherman's Bastion, Matthias Church, Heroes' Square, Andrássy Avenue and the Parliament. Free afternoon. Optional evening Danube cruise.",
        },
      },
      {
        day: 3,
        title: { bs: "Slobodno jutro i povratak", en: "Free morning and return" },
        description: {
          bs: "Doručak i odjava. Slobodno vrijeme za sajam ispred bazilike sv. Stjepana. Polazak nazad u 13:00, dolazak u Sarajevo oko 23:30.",
          en: "Breakfast and check-out. Free time at the St Stephen's Basilica market. Return departure 13:00, arrival in Sarajevo around 23:30.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.budapestParliament, img.budapestAerial, img.budapestSunset],
    badges: ["hot"],
    featured: true,
  },
  {
    slug: "advent-u-villachu",
    category: "advent",
    title: {
      bs: "Advent u Villachu i Klagenfurtu",
      en: "Advent in Villach and Klagenfurt",
      de: "Advent in Villach und Klagenfurt",
    },
    summary: {
      bs: "Koruški advent uz rijeku Dravu i Wörthersee: manji, mirniji sajmovi i austrijski specijaliteti.",
      en: "Carinthian Advent by the Drava river and Lake Wörthersee: smaller, quieter markets and Austrian treats.",
      de: "Kärntner Advent an der Drau und am Wörthersee: kleinere, ruhigere Märkte und österreichische Spezialitäten.",
    },
    months: [12],
    destinations: ["Villach", "Klagenfurt"],
    durationDays: 2,
    nights: 1,
    departures: [{ date: "2026-12-12", seatsTotal: 50, seatsLeft: 18, status: "open" }], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 219,
    prices: prices(219, 179), // TODO: potvrditi s Biss
    included: included({
      bs: "1 noćenje s doručkom u hotelu 3* u Villachu",
      en: "1 night with breakfast in a 3* hotel in Villach",
    }),
    excluded: excluded(),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i Villach", en: "Departure and Villach" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Vožnja preko Zagreba i Ljubljane. Dolazak u Villach oko 15:00, smještaj i šetnja adventskim sajmom u starom gradu.",
          en: "Departure 04:00 from Sarajevo with pick-ups, via Zagreb and Ljubljana. Arrival in Villach around 15:00, check-in and a walk through the Advent market in the old town.",
        },
      },
      {
        day: 2,
        title: { bs: "Klagenfurt i povratak", en: "Klagenfurt and return" },
        description: {
          bs: "Doručak i odjava. Vožnja do Klagenfurta (30 min): Neuer Platz, Zmajeva fontana i adventski sajam. Polazak nazad u 13:00, dolazak u Sarajevo oko 01:00.",
          en: "Breakfast and check-out. Drive to Klagenfurt (30 min): Neuer Platz, the Dragon Fountain and the Advent market. Return departure 13:00, arrival in Sarajevo around 01:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.alpineValley, img.xmasWreath, img.oldTownGermany],
    badges: ["novo"],
    featured: false,
  },
  {
    slug: "nova-godina-u-budimpesti",
    category: "nova-godina",
    title: {
      bs: "Nova godina 2027 u Budimpešti",
      en: "New Year 2027 in Budapest",
      de: "Silvester 2027 in Budapest",
    },
    summary: {
      bs: "Doček na Dunavu uz vatromet iznad Lančanog mosta. Tri noćenja u hotelu 4* blizu centra.",
      en: "Ring in the New Year by the Danube with fireworks over the Chain Bridge. Three nights in a 4* hotel near the centre.",
      de: "Silvester an der Donau mit Feuerwerk über der Kettenbrücke. Drei Nächte im 4*-Hotel nahe dem Zentrum.",
    },
    months: [12, 1],
    destinations: ["Budimpešta"],
    durationDays: 4,
    nights: 3,
    departures: [{ date: "2026-12-30", seatsTotal: 50, seatsLeft: 4, status: "confirmed" }], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 449,
    prices: [
      ...prices(449, 349),
      {
        key: "single",
        label: {
          bs: "Doplata za jednokrevetnu sobu",
          en: "Single room supplement",
          de: "Einzelzimmerzuschlag",
        },
        amount: 180,
      },
    ], // TODO: potvrditi s Biss
    included: included({
      bs: "3 noćenja s doručkom u hotelu 4*",
      en: "3 nights with breakfast in a 4* hotel",
    }),
    excluded: excluded(
      {
        bs: "Novogodišnja večera (fakultativno, oko 150 KM)",
        en: "New Year's Eve dinner (optional, about 150 KM)",
      },
      { bs: "Boravišna taksa", en: "City tax" },
    ),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i dolazak", en: "Departure and arrival" },
        description: {
          bs: "Polazak 30.12. u 04:00 iz Sarajeva, ukrcaj usput. Dolazak u Budimpeštu oko 14:00, smještaj. Navečer šetnja uz Dunav.",
          en: "Departure on 30 December at 04:00 from Sarajevo with pick-ups. Arrival in Budapest around 14:00, check-in. Evening walk by the Danube.",
        },
      },
      {
        day: 2,
        title: { bs: "Razgled i doček Nove godine", en: "Sightseeing and New Year's Eve" },
        description: {
          bs: "Doručak, razgled grada s lokalnim vodičem. Popodne odmor. Navečer doček na Dunavu ili fakultativna novogodišnja večera s muzikom.",
          en: "Breakfast, city tour with a local guide. Afternoon at leisure. In the evening, celebrate on the Danube or join the optional dinner with music.",
        },
      },
      {
        day: 3,
        title: { bs: "Prvi januar", en: "New Year's Day" },
        description: {
          bs: "Kasni doručak. Fakultativno: termalno kupatilo Széchenyi. Slobodno vrijeme.",
          en: "Late breakfast. Optional: Széchenyi thermal baths. Free time.",
        },
      },
      {
        day: 4,
        title: { bs: "Povratak", en: "Return" },
        description: {
          bs: "Doručak i odjava. Polazak nazad u 11:00, dolazak u Sarajevo 2.1. oko 21:30.",
          en: "Breakfast and check-out. Return departure 11:00, arrival in Sarajevo on 2 January around 21:30.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.budapestSunset, img.budapestParliament, img.budapestAerial],
    badges: ["posljednja-mjesta"],
    featured: true,
  },
  {
    slug: "nova-godina-u-pragu",
    category: "nova-godina",
    title: { bs: "Nova godina 2027 u Pragu", en: "New Year 2027 in Prague", de: "Silvester 2027 in Prag" },
    summary: {
      bs: "Staroměstski trg u ponoć, Karlov most i Praški dvorac. Tri noćenja s doručkom u hotelu 3*.",
      en: "Old Town Square at midnight, Charles Bridge and Prague Castle. Three nights in Prague.",
      de: "Altstädter Ring um Mitternacht, Karlsbrücke und Prager Burg. Drei Nächte in Prag.",
    },
    months: [12, 1],
    destinations: ["Prag"],
    durationDays: 5,
    nights: 3,
    departures: [{ date: "2026-12-29", seatsTotal: 50, seatsLeft: 17, status: "open" }], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 549,
    prices: [
      ...prices(549, 449),
      {
        key: "single",
        label: {
          bs: "Doplata za jednokrevetnu sobu",
          en: "Single room supplement",
          de: "Einzelzimmerzuschlag",
        },
        amount: 190,
      },
    ], // TODO: potvrditi s Biss
    included: included({
      bs: "3 noćenja s doručkom u hotelu 3*",
      en: "3 nights with breakfast in a 3* hotel",
    }),
    excluded: excluded({ bs: "Boravišna taksa", en: "City tax" }),
    program: [
      {
        day: 1,
        title: { bs: "Polazak", en: "Departure" },
        description: {
          bs: "Polazak 29.12. u 04:00 iz Sarajeva, ukrcaj usput. Vožnja preko Zagreba, Maribora i Beča s pauzama. Dolazak u Prag oko 21:00 i smještaj.",
          en: "Departure on 29 December at 04:00 from Sarajevo with pick-ups, via Zagreb, Maribor and Vienna. Arrival in Prague around 21:00 and check-in.",
        },
      },
      {
        day: 2,
        title: { bs: "Hradčani i Mala Strana", en: "Hradčany and Lesser Town" },
        description: {
          bs: "Doručak. Razgled s vodičem: Praški dvorac, katedrala sv. Vida, Zlatna ulica, Mala Strana i Karlov most.",
          en: "Breakfast. Guided tour: Prague Castle, St Vitus Cathedral, Golden Lane, the Lesser Town and Charles Bridge.",
        },
      },
      {
        day: 3,
        title: { bs: "Stari grad i doček", en: "Old Town and New Year's Eve" },
        description: {
          bs: "Doručak. Staroměstski trg, astronomski sat, Josefov i Vaclavski trg. Navečer doček na ulicama starog grada.",
          en: "Breakfast. Old Town Square, the Astronomical Clock, Josefov and Wenceslas Square. In the evening, celebrate in the Old Town.",
        },
      },
      {
        day: 4,
        title: { bs: "Prvi januar i polazak", en: "New Year's Day and departure" },
        description: {
          bs: "Kasni doručak i odjava. Slobodno vrijeme do 15:00, zatim polazak nazad uz noćnu vožnju.",
          en: "Late breakfast and check-out. Free time until 15:00, then overnight drive home.",
        },
      },
      {
        day: 5,
        title: { bs: "Dolazak kući", en: "Arrival home" },
        description: {
          bs: "Dolazak u Doboj oko 06:00, Zenicu oko 07:15 i Sarajevo oko 08:30.",
          en: "Arrival in Doboj around 06:00, Zenica around 07:15 and Sarajevo around 08:30.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.pragueBridge, img.pragueOldTown],
    badges: [],
    featured: true,
  },
  {
    slug: "graz-shopping",
    category: "shopping",
    title: { bs: "Graz — zimska sniženja", en: "Graz — winter sales", de: "Graz — Winterschlussverkauf" },
    summary: {
      bs: "Cijeli dan u Shopping City Seiersberg i centru Graza u vrijeme januarskih sniženja. Povratak noćnom vožnjom.",
      en: "A full day at Shopping City Seiersberg and central Graz during the January sales. Overnight return.",
      de: "Ein ganzer Tag in der Shopping City Seiersberg und im Zentrum von Graz im Januar-Schlussverkauf. Rückfahrt über Nacht.",
    },
    months: [1],
    destinations: ["Graz"],
    durationDays: 2,
    nights: 0,
    departures: [
      { date: "2027-01-09", seatsTotal: 50, seatsLeft: 33, status: "open" },
      { date: "2027-01-23", seatsTotal: 50, seatsLeft: 41, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 95,
    prices: prices(95, 85), // TODO: potvrditi s Biss
    included: included(),
    excluded: excluded(),
    program: [
      {
        day: 1,
        title: { bs: "Shopping dan", en: "Shopping day" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Dolazak u Shopping City Seiersberg oko 12:00. Slobodno vrijeme za kupovinu do 17:30, zatim kratka vožnja do centra Graza (Herrengasse, Hauptplatz). Polazak nazad u 20:00.",
          en: "Departure 04:00 from Sarajevo with pick-ups. Arrival at Shopping City Seiersberg around 12:00. Shopping until 17:30, then a short drive to central Graz. Return departure 20:00.",
        },
      },
      {
        day: 2,
        title: { bs: "Dolazak kući", en: "Arrival home" },
        description: {
          bs: "Noćna vožnja s pauzama. Dolazak u Sarajevo oko 04:30.",
          en: "Overnight drive with breaks. Arrival in Sarajevo around 04:30.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.shoppingBags, img.clothingStore],
    badges: [],
    featured: false,
  },
  {
    slug: "zagreb-sajam-cokolade-valentinovo",
    category: "vikend",
    title: {
      bs: "Zagreb — sajam čokolade za Valentinovo",
      en: "Zagreb — chocolate fair for Valentine's",
      de: "Zagreb — Schokoladenmesse zum Valentinstag",
    },
    summary: {
      bs: "Degustacije čokoladnih majstora iz cijele Evrope i šetnja zimskim Zagrebom u dvoje.",
      en: "Tastings from chocolatiers across Europe and a stroll through wintry Zagreb for two.",
      de: "Verkostungen europäischer Chocolatiers und ein Spaziergang zu zweit durch das winterliche Zagreb.",
    },
    months: [2],
    destinations: ["Zagreb"],
    durationDays: 1,
    nights: 0,
    departures: [{ date: "2027-02-13", seatsTotal: 50, seatsLeft: 46, status: "open" }], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 59,
    prices: prices(59, 49), // TODO: potvrditi s Biss
    included: included(),
    excluded: excluded({ bs: "Ulaznica za sajam (oko 10 KM)", en: "Fair ticket (about 10 KM)" }),
    program: [
      {
        day: 1,
        title: { bs: "Čokolada i Zagreb", en: "Chocolate and Zagreb" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Dolazak u Zagreb oko 11:00. Posjeta sajmu čokolade, zatim slobodno vrijeme u centru. Polazak nazad u 19:00, dolazak u Sarajevo oko 02:00.",
          en: "Departure 04:00 from Sarajevo with pick-ups. Arrival in Zagreb around 11:00. Visit to the chocolate fair, then free time in the centre. Return departure 19:00, arrival in Sarajevo around 02:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.xmasLights, img.travelPlanning],
    badges: ["novo"],
    featured: false,
  },
  {
    slug: "ljubljana-bled-klagenfurt",
    category: "visednevno",
    title: {
      bs: "Ljubljana, Bled i Klagenfurt",
      en: "Ljubljana, Bled and Klagenfurt",
      de: "Ljubljana, Bled und Klagenfurt",
    },
    summary: {
      bs: "Proljeće u Alpama: otok na Bledskom jezeru, kremšnita, Ljubljana i Klagenfurt na Wörtherseeju.",
      en: "Spring in the Alps: the island on Lake Bled, cream cake, Ljubljana and Klagenfurt on Lake Wörthersee.",
      de: "Frühling in den Alpen: die Insel im Bleder See, Cremeschnitte, Ljubljana und Klagenfurt am Wörthersee.",
    },
    months: [4, 5],
    destinations: ["Ljubljana", "Bled", "Klagenfurt"],
    durationDays: 3,
    nights: 2,
    departures: [
      { date: "2027-04-23", seatsTotal: 50, seatsLeft: 50, status: "open" },
      { date: "2027-04-30", seatsTotal: 50, seatsLeft: 44, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 359,
    prices: [
      ...prices(359, 289),
      {
        key: "single",
        label: {
          bs: "Doplata za jednokrevetnu sobu",
          en: "Single room supplement",
          de: "Einzelzimmerzuschlag",
        },
        amount: 120,
      },
    ], // TODO: potvrditi s Biss
    included: included({
      bs: "2 noćenja s doručkom u hotelu 3* u Ljubljani",
      en: "2 nights with breakfast in a 3* hotel in Ljubljana",
    }),
    excluded: excluded({
      bs: "Vožnja pletnom do otoka na Bledu (oko 35 KM)",
      en: "Pletna boat to Bled island (about 35 KM)",
    }),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i Ljubljana", en: "Departure and Ljubljana" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Dolazak u Ljubljanu oko 13:00, razgled grada s pratiocem i smještaj.",
          en: "Departure 04:00 from Sarajevo with pick-ups. Arrival in Ljubljana around 13:00, city tour with the escort and check-in.",
        },
      },
      {
        day: 2,
        title: { bs: "Bled i Klagenfurt", en: "Bled and Klagenfurt" },
        description: {
          bs: "Doručak. Vožnja do Bleda: šetnja oko jezera, fakultativno pletnom do otoka. Popodne Klagenfurt: Minimundus (fakultativno) i obala Wörtherseeja. Povratak u hotel.",
          en: "Breakfast. Drive to Bled: walk around the lake, optional pletna boat to the island. Afternoon in Klagenfurt: Minimundus (optional) and the Wörthersee shore. Back to the hotel.",
        },
      },
      {
        day: 3,
        title: { bs: "Povratak", en: "Return" },
        description: {
          bs: "Doručak i odjava. Slobodno jutro u Ljubljani. Polazak nazad u 12:00, dolazak u Sarajevo oko 22:00.",
          en: "Breakfast and check-out. Free morning in Ljubljana. Return departure 12:00, arrival in Sarajevo around 22:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.alpineLake, img.alpineLakeBoat, img.alpineValley],
    badges: [],
    featured: false,
  },
  {
    slug: "istra-4-dana",
    category: "visednevno",
    title: {
      bs: "Istra — 4 dana / 3 noćenja",
      en: "Istria — 4 days / 3 nights",
      de: "Istrien — 4 Tage / 3 Nächte",
    },
    summary: {
      bs: "Rovinj, Poreč, Pula s arenom i Motovun s tartufima. Smještaj s polupansionom u Poreču.",
      en: "Rovinj, Poreč, Pula and its arena, and Motovun with truffles. Half board in Poreč.",
      de: "Rovinj, Poreč, Pula mit Arena und Motovun mit Trüffeln. Halbpension in Poreč.",
    },
    months: [5, 6],
    destinations: ["Poreč", "Rovinj", "Pula", "Motovun"],
    durationDays: 4,
    nights: 3,
    departures: [
      { date: "2027-05-13", seatsTotal: 50, seatsLeft: 50, status: "open" },
      { date: "2027-06-03", seatsTotal: 50, seatsLeft: 50, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: pickupNorth,
    priceFrom: 499,
    prices: [
      ...prices(499, 399),
      {
        key: "single",
        label: {
          bs: "Doplata za jednokrevetnu sobu",
          en: "Single room supplement",
          de: "Einzelzimmerzuschlag",
        },
        amount: 150,
      },
    ], // TODO: potvrditi s Biss
    included: included({
      bs: "3 polupansiona u hotelu 3* u Poreču",
      en: "3 nights half board in a 3* hotel in Poreč",
    }),
    excluded: excluded(
      { bs: "Ulaznica za arenu u Puli (oko 20 KM)", en: "Pula Arena ticket (about 20 KM)" },
      { bs: "Boravišna taksa", en: "Tourist tax" },
    ),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i Poreč", en: "Departure and Poreč" },
        description: {
          bs: "Polazak u 04:00 iz Sarajeva, ukrcaj usput. Vožnja preko Zagreba i Rijeke. Dolazak u Poreč oko 15:00, smještaj, večera.",
          en: "Departure 04:00 from Sarajevo with pick-ups, via Zagreb and Rijeka. Arrival in Poreč around 15:00, check-in, dinner.",
        },
      },
      {
        day: 2,
        title: { bs: "Rovinj i Pula", en: "Rovinj and Pula" },
        description: {
          bs: "Doručak. Rovinj: crkva sv. Eufemije i stare ulice. Popodne Pula: arena, Augustov hram i Slavoluk Sergijevaca. Večera u hotelu.",
          en: "Breakfast. Rovinj: St Euphemia's church and the old streets. Afternoon in Pula: the arena, Temple of Augustus and Arch of the Sergii. Dinner at the hotel.",
        },
      },
      {
        day: 3,
        title: { bs: "Motovun i Poreč", en: "Motovun and Poreč" },
        description: {
          bs: "Doručak. Motovun i degustacija tartufa (fakultativno). Popodne Eufrazijeva bazilika u Poreču i kupanje. Večera.",
          en: "Breakfast. Motovun and an optional truffle tasting. Afternoon: the Euphrasian Basilica in Poreč and a swim. Dinner.",
        },
      },
      {
        day: 4,
        title: { bs: "Povratak", en: "Return" },
        description: {
          bs: "Doručak i odjava. Polazak nazad u 09:00, dolazak u Sarajevo oko 21:00.",
          en: "Breakfast and check-out. Return departure 09:00, arrival in Sarajevo around 21:00.",
        },
      },
    ],
    documents: docsEU,
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.harbourTown, img.adriaticWalls, img.beachSunset],
    badges: [],
    featured: true,
  },
  {
    slug: "ljeto-makarska",
    category: "ljeto",
    title: { bs: "Ljeto 2027 — Makarska", en: "Summer 2027 — Makarska", de: "Sommer 2027 — Makarska" },
    summary: {
      bs: "Sedam noćenja s polupansionom, plaže ispod Biokova i šetnica uz more. Polazak subotom.",
      en: "Seven nights half board, beaches below Biokovo and a seaside promenade. Saturday departures.",
      de: "Sieben Nächte Halbpension, Strände unter dem Biokovo und eine Uferpromenade. Abfahrt samstags.",
    },
    months: [6, 7, 8],
    destinations: ["Makarska"],
    durationDays: 8,
    nights: 7,
    departures: [
      { date: "2027-06-26", seatsTotal: 50, seatsLeft: 50, status: "open" },
      { date: "2027-07-10", seatsTotal: 50, seatsLeft: 50, status: "open" },
      { date: "2027-08-07", seatsTotal: 50, seatsLeft: 50, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: [
      { city: "Zenica", time: "05:00", place: "Školska 10 (poslovnica)" },
      { city: "Kakanj", time: "05:25", place: "Autobuska stanica" },
      { city: "Visoko", time: "05:45", place: "Benzinska pumpa Energopetrol" },
      { city: "Sarajevo", time: "06:30", place: "Autobuska stanica Sarajevo" },
      { city: "Mostar", time: "08:45", place: "Autobuska stanica" },
    ],
    priceFrom: 690,
    prices: prices(690, 450), // TODO: potvrditi s Biss
    included: included({
      bs: "7 polupansiona u hotelu 3* blizu plaže",
      en: "7 nights half board in a 3* hotel near the beach",
    }),
    excluded: excluded({ bs: "Boravišna taksa", en: "Tourist tax" }),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i dolazak u Makarsku", en: "Departure and arrival in Makarska" },
        description: {
          bs: "Polazak u 05:00 iz Zenice, ukrcaj usput preko Sarajeva i Mostara. Dolazak u Makarsku oko 12:00, smještaj od 14:00, večera.",
          en: "Departure 05:00 from Zenica with pick-ups via Sarajevo and Mostar. Arrival in Makarska around 12:00, check-in from 14:00, dinner.",
        },
      },
      {
        day: 2,
        title: { bs: "Odmor na moru (2.–7. dan)", en: "Beach holiday (days 2–7)" },
        description: {
          bs: "Doručak i večera u hotelu. Slobodni dani za plažu. Fakultativno: izlet brodom na Brač i Hvar, Skywalk Biokovo.",
          en: "Breakfast and dinner at the hotel. Free beach days. Optional: boat trip to Brač and Hvar, Biokovo Skywalk.",
        },
      },
      {
        day: 8,
        title: { bs: "Povratak", en: "Return" },
        description: {
          bs: "Doručak i odjava do 10:00. Polazak nazad u 11:00, dolazak u Sarajevo oko 17:00 i Zenicu oko 18:30.",
          en: "Breakfast and check-out by 10:00. Return departure 11:00, arrival in Sarajevo around 17:00 and Zenica around 18:30.",
        },
      },
    ],
    documents: {
      bs: "Važeća lična karta ili pasoš za BiH državljane (Hrvatska). Na granici EU uzimaju se otisci prstiju i fotografija (sistem EES).",
      en: "Valid ID card or passport for BiH citizens (Croatia). Fingerprints and a photo are taken at the EU border (EES).",
    },
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 7,
    cancellation,
    images: [img.beachSunset, img.adriaticWalls, img.harbourTown],
    badges: ["novo"],
    featured: false,
  },
  {
    slug: "ljeto-grcka-paralija",
    category: "ljeto",
    title: {
      bs: "Ljeto 2027 — Grčka, Paralija",
      en: "Summer 2027 — Greece, Paralia",
      de: "Sommer 2027 — Griechenland, Paralia",
    },
    summary: {
      bs: "Deset dana / sedam noćenja na pješčanim plažama ispod Olimpa. Studio apartmani blizu mora.",
      en: "Ten days / seven nights on the sandy beaches below Mount Olympus. Studio apartments near the sea.",
      de: "Zehn Tage / sieben Nächte an den Sandstränden unterhalb des Olymp. Studio-Apartments in Meeresnähe.",
    },
    months: [7, 8],
    destinations: ["Paralija", "Solun"],
    durationDays: 10,
    nights: 7,
    departures: [
      { date: "2027-07-02", seatsTotal: 50, seatsLeft: 50, status: "open" },
      { date: "2027-07-23", seatsTotal: 50, seatsLeft: 50, status: "open" },
    ], // TODO: potvrditi s Biss
    pickupPoints: [
      { city: "Zenica", time: "18:00", place: "Školska 10 (poslovnica)" },
      { city: "Kakanj", time: "18:25", place: "Autobuska stanica" },
      { city: "Visoko", time: "18:45", place: "Benzinska pumpa Energopetrol" },
      { city: "Sarajevo", time: "19:30", place: "Autobuska stanica Sarajevo" },
    ],
    priceFrom: 790,
    prices: prices(790, 550), // TODO: potvrditi s Biss
    included: included({
      bs: "7 noćenja u studio apartmanu (bez ishrane)",
      en: "7 nights in a studio apartment (self-catering)",
    }),
    excluded: excluded({
      bs: "Boravišna taksa (oko 3 EUR po sobi po noći)",
      en: "Tourist tax (about 3 EUR per room per night)",
    }),
    program: [
      {
        day: 1,
        title: { bs: "Polazak navečer", en: "Evening departure" },
        description: {
          bs: "Polazak u 18:00 iz Zenice, ukrcaj usput. Noćna vožnja preko Srbije i Sjeverne Makedonije s pauzama.",
          en: "Departure 18:00 from Zenica with pick-ups. Overnight drive via Serbia and North Macedonia with breaks.",
        },
      },
      {
        day: 2,
        title: { bs: "Dolazak u Paraliju", en: "Arrival in Paralia" },
        description: {
          bs: "Dolazak oko 12:00, smještaj u apartmane od 14:00. Ostatak dana slobodan.",
          en: "Arrival around 12:00, apartment check-in from 14:00. Rest of the day free.",
        },
      },
      {
        day: 3,
        title: { bs: "Odmor (3.–8. dan)", en: "Beach holiday (days 3–8)" },
        description: {
          bs: "Slobodni dani. Fakultativno: Solun, manastiri Meteori, krstarenje do Skiatosa.",
          en: "Free days. Optional: Thessaloniki, Meteora monasteries, a cruise to Skiathos.",
        },
      },
      {
        day: 9,
        title: { bs: "Polazak nazad", en: "Departure home" },
        description: {
          bs: "Odjava do 10:00. Slobodno vrijeme do polaska u 17:00, noćna vožnja.",
          en: "Check-out by 10:00. Free time until the 17:00 departure, overnight drive.",
        },
      },
      {
        day: 10,
        title: { bs: "Dolazak kući", en: "Arrival home" },
        description: {
          bs: "Dolazak u Sarajevo oko 09:00 i Zenicu oko 10:30.",
          en: "Arrival in Sarajevo around 09:00 and Zenica around 10:30.",
        },
      },
    ],
    documents: {
      bs: "Važeći biometrijski pasoš. Tranzit kroz Srbiju i Sjevernu Makedoniju. Na granici EU uzimaju se otisci prstiju i fotografija (sistem EES).",
      en: "Valid biometric passport. Transit through Serbia and North Macedonia. Fingerprints and a photo are taken at the EU border (EES).",
    },
    minPassengers: 40,
    depositPercent: 40,
    balanceDaysBefore: 14,
    cancellation,
    images: [img.greekCoast, img.beachSunset],
    badges: [],
    featured: false,
  },
];
