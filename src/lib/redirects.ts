import type { Redirect } from "next/dist/lib/load-custom-routes";

/*
 * 301 preusmjerenja sa starog WordPress sajta (biss-tours.ba).
 * Učitava ih next.config.ts, pa ovdje nema importa sa "@/" aliasom — slugovi su prepisani ručno.
 * TODO: potvrditi s Biss — izvući stvarnu listu URL-ova starog sajta (sitemap / Search Console)
 * i dopuniti mapu STARI → NOVI slug gdje se razlikuju.
 */

const LINE_SLUGS = [
  "sarajevo-frankfurt",
  "sarajevo-bec",
  "sarajevo-linz",
  "sarajevo-stokholm",
  "sarajevo-goteborg",
  "sarajevo-zagreb",
  "sarajevo-pula",
  "sarajevo-rijeka-pula",
  "sarajevo-banja-luka-prijedor",
  "zenica-sarajevo",
];

const TRIP_SLUGS = [
  "advent-u-ljubljani",
  "advent-u-zagrebu-jednodnevni",
  "advent-u-zagrebu-dvodnevni",
  "advent-u-budimpesti",
  "advent-u-villachu",
  "nova-godina-u-budimpesti",
  "nova-godina-u-pragu",
  "graz-shopping",
  "zagreb-sajam-cokolade-valentinovo",
  "ljubljana-bled-klagenfurt",
  "istra-4-dana",
  "ljeto-makarska",
  "ljeto-grcka-paralija",
];

const SCHOOL_SLUGS = [
  "ekskurzija-mostar-blagaj-pocitelj",
  "ekskurzija-jajce-travnik",
  "ekskurzija-zagreb-osnovna",
  "ekskurzija-bec-budimpesta",
  "ekskurzija-prag",
  "ekskurzija-italija",
];

/** Stari slugovi koji se razlikuju od novih (stari → novi). Dopuniti kad stigne lista starih URL-ova. */
const RENAMED_TRIPS: Record<string, string> = {
  // "advent-ljubljana": "advent-u-ljubljani", // primjer
};

const MONTHS: Record<string, number> = {
  januar: 1, februar: 2, mart: 3, april: 4, maj: 5, juni: 6, juli: 7,
  august: 8, septembar: 9, oktobar: 10, novembar: 11, decembar: 12,
};

const r = (source: string, destination: string): Redirect => ({ source, destination, statusCode: 301 });

export const legacyRedirects: Redirect[] = [
  // Njemačka verzija ukinuta (odluka 59): /de/* → engleska
  r("/de", "/en"),
  r("/de/:path*", "/en/:path*"),

  // Linije: /sarajevo-frankfurt → /linije/sarajevo-frankfurt
  ...LINE_SLUGS.map((s) => r(`/${s}`, `/linije/${s}`)),

  // Putovanja po kategoriji/mjesecu: poznati slug → detalj, ostalo → katalog s filterom
  ...["advent", "novembar", "februar"].flatMap((cat) => [
    ...TRIP_SLUGS.map((s) => r(`/${cat}/${s}`, `/putovanja/${s}`)),
    ...Object.entries(RENAMED_TRIPS).map(([from, to]) => r(`/${cat}/${from}`, `/putovanja/${to}`)),
    r(`/${cat}/:slug*`, cat === "advent" ? "/putovanja?vrsta=advent" : `/putovanja?mjesec=${MONTHS[cat]}`),
  ]),

  // Stare ekskurzije: poznati program → kartica na /ekskurzije, ostalo → /ekskurzije
  ...SCHOOL_SLUGS.map((s) => r(`/ekskurzije/${s}`, `/ekskurzije#${s}`)),
  r("/ekskurzije/:slug+", "/ekskurzije"),

  // Aranžmani: ekskurzije prije opšteg pravila; mjesec u putanji → filter mjeseca
  r("/aranzmani/ekskurzije/:path*", "/ekskurzije"),
  ...Object.entries(MONTHS).map(([name, m]) => r(`/aranzmani/${name}/:path*`, `/putovanja?mjesec=${m}`)),
  r("/aranzmani/:path*", "/putovanja"),

  // Usluge i Biss grupa
  r("/prevoz-putnika", "/linije"),
  r("/iznajmljivanje-autobusa", "/najam-autobusa"),
  r("/hemijska-cistiona", "/o-nama#biss-grupa"),
  r("/autoservis-i-autodijelovi", "/o-nama#biss-grupa"),
  r("/hotel-biss", "/o-nama#biss-grupa"),
  r("/foto", "/o-nama#galerija"),
  r("/video", "/o-nama#galerija"),

  // Pravne stranice
  r("/opsti-uslovi-putovanja", "/uslovi"),
  r("/politika-privatnosti", "/privatnost"),
  r("/politika-kolacica", "/kolacici"),
];
