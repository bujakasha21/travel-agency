import type { SchoolTrip } from "@/lib/schemas";
import { img } from "./images";

/*
 * Ekskurzije: cijena na upit (zavisi od broja učenika, sezone i smještaja).
 * Termini se dogovaraju sa školom, pa departures ostaju prazni.
 * TODO: potvrditi s Biss — programi i destinacije koje stvarno nude.
 */

const included = (extra: string, extraEn: string) => ({
  bs: [
    "Prevoz turističkim autobusom sa sigurnosnim pojasevima",
    extra,
    "Licencirani turistički vodič i pratilac Biss Toursa",
    "Putno zdravstveno osiguranje",
    "Besplatno putovanje za nastavnike (1 na 15 učenika)",
  ],
  en: [
    "Touring coach with seat belts",
    extraEn,
    "Licensed tour guide and Biss Tours escort",
    "Travel health insurance",
    "Free place for teachers (1 per 15 students)",
  ],
});

const excluded = {
  bs: ["Ulaznice koje nisu navedene u programu", "Lični troškovi"],
  en: ["Entrance fees not listed in the programme", "Personal expenses"],
};

const safetyNotes = {
  bs: [
    "Vožnja samo danju za učenike osnovnih škola",
    "Pauza svaka 2 sata vožnje",
    "Spisak putnika i kontakti roditelja kod pratioca",
  ],
  en: [
    "Daytime driving only for primary school pupils",
    "A break every 2 hours of driving",
    "Passenger list and parent contacts kept by the escort",
  ],
};

const base = {
  departures: [],
  priceOnRequest: true,
  excluded,
  safetyNotes,
  minPassengers: 30,
  depositPercent: 30,
  balanceDaysBefore: 7,
  cancellation: [
    { daysBefore: 30, percent: 0 },
    { daysBefore: 15, percent: 20 },
    { daysBefore: 7, percent: 50 },
    { daysBefore: 0, percent: 100 },
  ],
  badges: [] as SchoolTrip["badges"],
  featured: false,
  prices: [],
};

export const schoolTrips: SchoolTrip[] = [
  {
    ...base,
    slug: "ekskurzija-mostar-blagaj-pocitelj",
    level: "osnovna",
    grades: "3.–5.",
    title: { bs: "Mostar, Blagaj i Počitelj", en: "Mostar, Blagaj and Počitelj" },
    summary: {
      bs: "Jednodnevna ekskurzija: Stari most, Tekija na vrelu Bune i kameni Počitelj.",
      en: "Day trip: the Old Bridge, the Tekke at the Buna spring and stone-built Počitelj.",
    },
    months: [4, 5, 6, 9, 10],
    destinations: ["Mostar", "Blagaj", "Počitelj"],
    durationDays: 1,
    nights: 0,
    pickupPoints: [{ city: "Po dogovoru sa školom", time: "07:00" }],
    included: included("Ručak u restoranu u Blagaju", "Lunch at a restaurant in Blagaj"),
    program: [
      {
        day: 1,
        title: { bs: "Hercegovina u jednom danu", en: "Herzegovina in one day" },
        description: {
          bs: "Polazak ispred škole u 07:00. Počitelj: tvrđava i Sahat-kula. Blagaj: vrelo Bune i Tekija, ručak. Mostar: Stari most, Kujundžiluk i Koski Mehmed-pašina džamija. Povratak oko 19:00.",
          en: "Departure from the school at 07:00. Počitelj: the fortress and clock tower. Blagaj: the Buna spring and Tekke, lunch. Mostar: the Old Bridge, Kujundžiluk and Koski Mehmed Pasha Mosque. Back around 19:00.",
        },
      },
    ],
    documents: { bs: "Đačka knjižica ili lična karta.", en: "Student booklet or ID card." },
    images: [img.groupHikers, img.schoolBooks], // TODO: potvrditi s Biss — prave fotografije Mostara s ekskurzija
  },
  {
    ...base,
    slug: "ekskurzija-jajce-travnik",
    level: "osnovna",
    grades: "4.–6.",
    title: { bs: "Jajce i Travnik — kraljevski grad", en: "Jajce and Travnik — the royal town" },
    summary: {
      bs: "Historija iz udžbenika na licu mjesta: Pliva, mlinčići, katakombe i Muzej AVNOJ-a.",
      en: "History from the textbook on site: the Pliva waterfall, watermills, catacombs and the AVNOJ Museum.",
    },
    months: [4, 5, 6, 9, 10],
    destinations: ["Jajce", "Travnik"],
    durationDays: 1,
    nights: 0,
    pickupPoints: [{ city: "Po dogovoru sa školom", time: "07:30" }],
    included: included("Ručak u Travniku", "Lunch in Travnik"),
    program: [
      {
        day: 1,
        title: { bs: "Jajce i Travnik", en: "Jajce and Travnik" },
        description: {
          bs: "Polazak u 07:30. Jajce: vodopad Plive, tvrđava, katakombe, Muzej AVNOJ-a i Plivski mlinčići. Ručak u Travniku, Plava voda i Rodna kuća Ive Andrića. Povratak oko 18:30.",
          en: "Departure 07:30. Jajce: the Pliva waterfall, fortress, catacombs, AVNOJ Museum and the Pliva watermills. Lunch in Travnik, Plava Voda and Ivo Andrić's birthplace. Back around 18:30.",
        },
      },
    ],
    documents: { bs: "Đačka knjižica ili lična karta.", en: "Student booklet or ID card." },
    images: [img.alpineValley, img.schoolBooks],
  },
  {
    ...base,
    slug: "ekskurzija-zagreb-osnovna",
    level: "osnovna",
    grades: "7.–9.",
    title: { bs: "Zagreb — Tehnički muzej i ZOO", en: "Zagreb — Technical Museum and Zoo" },
    summary: {
      bs: "Dvodnevna ekskurzija za starije razrede: Tehnički muzej Nikola Tesla, zoološki vrt i Gornji grad.",
      en: "Two-day trip for older pupils: the Nikola Tesla Technical Museum, the zoo and the Upper Town.",
    },
    months: [4, 5, 6],
    destinations: ["Zagreb"],
    durationDays: 2,
    nights: 1,
    pickupPoints: [{ city: "Po dogovoru sa školom", time: "06:00" }],
    included: included(
      "1 noćenje s doručkom i večerom u hostelu/hotelu",
      "1 night with breakfast and dinner in a hostel/hotel",
    ),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i Gornji grad", en: "Departure and Upper Town" },
        description: {
          bs: "Polazak u 06:00. Dolazak u Zagreb oko 12:00. Razgled Gornjeg grada s vodičem, smještaj i večera.",
          en: "Departure 06:00. Arrival in Zagreb around 12:00. Guided tour of the Upper Town, check-in and dinner.",
        },
      },
      {
        day: 2,
        title: { bs: "Muzej, ZOO i povratak", en: "Museum, zoo and return" },
        description: {
          bs: "Doručak. Tehnički muzej Nikola Tesla i zoološki vrt u Maksimiru. Polazak nazad u 15:00, dolazak oko 21:00.",
          en: "Breakfast. Nikola Tesla Technical Museum and Maksimir Zoo. Return departure 15:00, arrival around 21:00.",
        },
      },
    ],
    documents: {
      bs: "Važeći pasoš ili lična karta i saglasnost roditelja ovjerena kod notara.",
      en: "Valid passport or ID card and notarised parental consent.",
    },
    images: [img.schoolBooks, img.groupHikers], // TODO: potvrditi s Biss — prave fotografije Zagreba s ekskurzija
  },
  {
    ...base,
    slug: "ekskurzija-bec-budimpesta",
    level: "srednja",
    grades: "2.–4.",
    title: { bs: "Beč i Budimpešta", en: "Vienna and Budapest" },
    summary: {
      bs: "Četiri dana kroz dvije prijestolnice Habsburške monarhije: Schönbrunn, Ring, parlament i Ribarska tvrđava.",
      en: "Four days through two Habsburg capitals: Schönbrunn, the Ring, the Parliament and Fisherman's Bastion.",
    },
    months: [3, 4, 5, 10],
    destinations: ["Beč", "Budimpešta"],
    durationDays: 4,
    nights: 3,
    pickupPoints: [{ city: "Po dogovoru sa školom", time: "05:00" }],
    included: included("3 noćenja s doručkom u hotelu 3*", "3 nights with breakfast in a 3* hotel"),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i Budimpešta", en: "Departure and Budapest" },
        description: {
          bs: "Polazak u 05:00. Dolazak u Budimpeštu oko 15:00, smještaj i večernja šetnja uz Dunav.",
          en: "Departure 05:00. Arrival in Budapest around 15:00, check-in and an evening walk by the Danube.",
        },
      },
      {
        day: 2,
        title: { bs: "Budimpešta", en: "Budapest" },
        description: {
          bs: "Razgled s vodičem: Budimski dvorac, Ribarska tvrđava, parlament i Trg heroja. Popodne vožnja do Beča i smještaj.",
          en: "Guided tour: Buda Castle, Fisherman's Bastion, the Parliament and Heroes' Square. Afternoon drive to Vienna and check-in.",
        },
      },
      {
        day: 3,
        title: { bs: "Beč", en: "Vienna" },
        description: {
          bs: "Dvorac Schönbrunn, Ringstrasse, katedrala sv. Stjepana i Prater. Fakultativno: Prirodnjački muzej.",
          en: "Schönbrunn Palace, the Ringstrasse, St Stephen's Cathedral and the Prater. Optional: Natural History Museum.",
        },
      },
      {
        day: 4,
        title: { bs: "Povratak", en: "Return" },
        description: {
          bs: "Doručak i polazak u 08:00. Dolazak kući oko 19:00.",
          en: "Breakfast and departure at 08:00. Arrival home around 19:00.",
        },
      },
    ],
    documents: docs(),
    images: [img.vienna, img.budapestParliament],
  },
  {
    ...base,
    slug: "ekskurzija-prag",
    level: "srednja",
    grades: "3.–4.",
    title: { bs: "Prag — maturska ekskurzija", en: "Prague — graduation trip" },
    summary: {
      bs: "Pet dana s tri noćenja u Pragu, uz usputno razgledanje Bratislave. Omiljena maturska destinacija.",
      en: "Five days with three nights in Prague and a stop in Bratislava. A favourite graduation destination.",
    },
    months: [4, 5, 9],
    destinations: ["Prag", "Bratislava"],
    durationDays: 5,
    nights: 3,
    pickupPoints: [{ city: "Po dogovoru sa školom", time: "04:00" }],
    included: included("3 noćenja s doručkom u hotelu 3*", "3 nights with breakfast in a 3* hotel"),
    program: [
      {
        day: 1,
        title: { bs: "Polazak i Bratislava", en: "Departure and Bratislava" },
        description: {
          bs: "Polazak u 04:00. Kratak razgled Bratislave, dolazak u Prag navečer i smještaj.",
          en: "Departure 04:00. Short tour of Bratislava, arrival in Prague in the evening and check-in.",
        },
      },
      {
        day: 2,
        title: { bs: "Praški dvorac i Mala Strana", en: "Prague Castle and Lesser Town" },
        description: { bs: "Razgled s vodičem i Karlov most.", en: "Guided tour and Charles Bridge." },
      },
      {
        day: 3,
        title: { bs: "Stari grad", en: "Old Town" },
        description: {
          bs: "Staroměstski trg, astronomski sat, Josefov. Popodne slobodno, navečer krstarenje Vltavom (fakultativno).",
          en: "Old Town Square, the Astronomical Clock, Josefov. Free afternoon, optional evening Vltava cruise.",
        },
      },
      {
        day: 4,
        title: { bs: "Polazak nazad", en: "Departure home" },
        description: {
          bs: "Doručak, slobodno jutro, polazak u 14:00 i noćna vožnja.",
          en: "Breakfast, free morning, 14:00 departure and overnight drive.",
        },
      },
      {
        day: 5,
        title: { bs: "Dolazak kući", en: "Arrival home" },
        description: { bs: "Dolazak ispred škole oko 07:00.", en: "Arrival at the school around 07:00." },
      },
    ],
    documents: docs(),
    images: [img.pragueOldTown, img.pragueBridge],
  },
  {
    ...base,
    slug: "ekskurzija-italija",
    level: "srednja",
    grades: "3.–4.",
    title: { bs: "Italija — Venecija, Firenca, Rim", en: "Italy — Venice, Florence, Rome" },
    summary: {
      bs: "Šest dana renesanse i antike: Duždeva palata, Firenca Medičija, Koloseum i Vatikan.",
      en: "Six days of Renaissance and antiquity: the Doge's Palace, Medici Florence, the Colosseum and the Vatican.",
    },
    months: [4, 5, 9, 10],
    destinations: ["Venecija", "Firenca", "Rim"],
    durationDays: 6,
    nights: 3,
    pickupPoints: [{ city: "Po dogovoru sa školom", time: "20:00" }],
    included: included(
      "3 noćenja s doručkom (Lido di Jesolo, Montecatini, Rim)",
      "3 nights with breakfast (Lido di Jesolo, Montecatini, Rome)",
    ),
    program: [
      {
        day: 1,
        title: { bs: "Polazak navečer", en: "Evening departure" },
        description: {
          bs: "Polazak u 20:00, noćna vožnja preko Zagreba i Ljubljane.",
          en: "Departure 20:00, overnight drive via Zagreb and Ljubljana.",
        },
      },
      {
        day: 2,
        title: { bs: "Venecija", en: "Venice" },
        description: {
          bs: "Brodom do Trga sv. Marka, Duždeva palata (izvana), most Rialto. Smještaj u Lido di Jesolo.",
          en: "Boat to St Mark's Square, the Doge's Palace (outside), the Rialto Bridge. Overnight in Lido di Jesolo.",
        },
      },
      {
        day: 3,
        title: { bs: "Firenca", en: "Florence" },
        description: {
          bs: "Katedrala Santa Maria del Fiore, Ponte Vecchio, Piazza della Signoria. Smještaj u Montecatini.",
          en: "Florence Cathedral, Ponte Vecchio, Piazza della Signoria. Overnight in Montecatini.",
        },
      },
      {
        day: 4,
        title: { bs: "Rim — antički", en: "Ancient Rome" },
        description: {
          bs: "Koloseum, Forum, Fontana di Trevi, Španske stepenice. Smještaj u Rimu.",
          en: "Colosseum, Forum, Trevi Fountain, Spanish Steps. Overnight in Rome.",
        },
      },
      {
        day: 5,
        title: { bs: "Vatikan i polazak", en: "Vatican and departure" },
        description: {
          bs: "Trg i bazilika sv. Petra. Polazak u 15:00, noćna vožnja.",
          en: "St Peter's Square and Basilica. Departure 15:00, overnight drive.",
        },
      },
      {
        day: 6,
        title: { bs: "Dolazak kući", en: "Arrival home" },
        description: { bs: "Dolazak ispred škole oko 12:00.", en: "Arrival at the school around 12:00." },
      },
    ],
    documents: docs(),
    images: [img.rome, img.venice, img.cinqueTerre],
  },
];

function docs() {
  return {
    bs: "Važeći biometrijski pasoš i saglasnost roditelja ovjerena kod notara (za maloljetne učenike).",
    en: "Valid biometric passport and notarised parental consent (for minors).",
  };
}
