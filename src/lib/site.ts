/** Podaci o firmi koji nisu sadržaj (ne mijenjaju se kroz CMS). */
export const site = {
  name: "Biss Tours",
  legalName: "Babić-Bisstours d.o.o. Zenica",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  founded: 1991,
  buses: 40,
  complaintsPhone: "062 808 962",
  social: {
    facebook: "https://www.facebook.com/bisstours",
    instagram: "https://www.instagram.com/bisstours",
    youtube: "https://www.youtube.com/@bisstours",
  },
  // TODO: potvrditi s Biss — tačni linkovi društvenih mreža i FlixBus partner link
  flixbusUrl: "https://www.flixbus.ba",
  demoData: process.env.NEXT_PUBLIC_DEMO_DATA === "true",
} as const;

/** Fiksni kurs Centralne banke BiH (valutni odbor). */
export const EUR_RATE = 1.95583;
