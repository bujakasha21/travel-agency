import "server-only";
import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";
import { normalize } from "@/lib/schedule";
import type { Locale } from "@/i18n/routing";
import { buildTools } from "./tools";

/*
 * Demo režim bez ANTHROPIC_API_KEY: prepoznaje ključne riječi i poziva iste alate,
 * pa korisnik vidi prave kartice iz demo podataka. Nije "pametan" — samo pokazuje tok.
 */

type Step = { tool: keyof ReturnType<typeof buildTools>; input: Record<string, unknown>; text: string };

const TXT = {
  bs: {
    lines: (to: string) => `Evo polazaka iz voznog reda${to ? ` (${to})` : ""}. Otvorite liniju za sve stanice i rezervaciju karte.`,
    advent: "Ovo su adventska putovanja s najbližim terminima. Kliknite na putovanje za program i slobodna mjesta.",
    trips: "Evo nekoliko putovanja iz naše ponude.",
    school: "Ovo su naši programi ekskurzija. Cijenu šaljemo na upit, prilagođenu broju učenika i terminu.",
    offices: "Naše poslovnice, radno vrijeme i brojevi. Najbrže nas dobijete na Viber.",
    policy: "Opšti uslovi plaćanja i otkaza. Tačni uslovi za svako putovanje su na njegovoj stranici.",
    faq: "Česta pitanja — ako ne nađete odgovor, pišite nam na Viber.",
    rental: "Za najam autobusa pošaljite upit preko stranice [Najam autobusa](/najam-autobusa#upit) ili pišite na Viber Zenica 061 892 834.",
    fallback:
      "Ovo je demo režim asistenta (bez AI ključa) — razumijem samo jednostavna pitanja o linijama, putovanjima, ekskurzijama, poslovnicama i uslovima. Probajte npr. „Kada ide autobus za Frankfurt?” ili pišite na Viber 061 053 132.",
    demo: "\n\n_Demo režim: odgovor je sastavljen po ključnim riječima, bez AI modela._",
  },
  en: {
    lines: (to: string) => `Here are the lines${to ? ` to ${to}` : ""} from our timetable. Open a line for all stops and to book a ticket.`,
    advent: "These are our Advent trips with the nearest dates. Open a trip for the itinerary and free seats.",
    trips: "Here are a few trips from our offer.",
    school: "These are our school trip programmes. The price is on request, tailored to group size and date.",
    offices: "Our offices, opening hours and numbers. Viber is the fastest way to reach us.",
    policy: "General payment and cancellation terms. Exact terms for each trip are on its page.",
    faq: "Frequently asked questions — if your answer isn't here, message us on Viber.",
    rental: "For coach hire, send a request on the [Coach hire](/en/najam-autobusa#upit) page or message Zenica on Viber 061 892 834.",
    fallback:
      "This is the assistant's demo mode (no AI key) — it understands only simple questions about lines, trips, school trips, offices and terms. Try “When is the bus to Frankfurt?” or message us on Viber 061 053 132.",
    demo: "\n\n_Demo mode: this answer was put together from keywords, without an AI model._",
  },
  de: {
    lines: (to: string) => `Hier sind die Linien${to ? ` nach ${to}` : ""} aus unserem Fahrplan. Öffnen Sie eine Linie für alle Haltestellen und die Buchung.`,
    advent: "Das sind unsere Adventsreisen mit den nächsten Terminen. Öffnen Sie eine Reise für Programm und freie Plätze.",
    trips: "Hier einige Reisen aus unserem Angebot.",
    school: "Das sind unsere Klassenfahrt-Programme. Den Preis senden wir auf Anfrage, passend zu Gruppe und Termin.",
    offices: "Unsere Büros, Öffnungszeiten und Nummern. Am schnellsten erreichen Sie uns über Viber.",
    policy: "Allgemeine Zahlungs- und Stornobedingungen. Die genauen Bedingungen stehen auf der Seite jeder Reise.",
    faq: "Häufige Fragen — wenn Ihre Antwort fehlt, schreiben Sie uns auf Viber.",
    rental: "Für eine Busmiete senden Sie eine Anfrage auf der Seite [Busmiete](/de/najam-autobusa#upit) oder schreiben Sie Zenica auf Viber 061 892 834.",
    fallback:
      "Das ist der Demo-Modus des Assistenten (ohne KI-Schlüssel) — er versteht nur einfache Fragen zu Linien, Reisen, Klassenfahrten, Büros und Bedingungen. Probieren Sie „Wann fährt der Bus nach Frankfurt?” oder schreiben Sie auf Viber 061 053 132.",
    demo: "\n\n_Demo-Modus: Die Antwort wurde anhand von Stichwörtern erstellt, ohne KI-Modell._",
  },
} as const;

const CITIES = ["frankfurt", "munchen", "beč", "bec", "wien", "vienna", "linz", "stokholm", "stockholm", "goteborg", "malmo", "ljubljana", "pula", "rijeka", "sarajevo", "zenica", "dortmund", "stuttgart", "berlin"];

function plan(text: string, locale: Locale): Step | { text: string } {
  const t = TXT[locale];
  const q = normalize(text);
  const has = (...words: string[]) => words.some((w) => q.includes(normalize(w)));

  if (has("najam", "iznajm", "hire", "rent", "miete", "mieten")) return { text: t.rental };
  if (has("ekskurz", "skol", "school", "klassen", "schule"))
    return { tool: "getSchoolTrips", input: has("sredn", "secondary", "gymnas") ? { level: "srednja" } : {}, text: t.school };
  if (has("advent", "bozic", "christmas", "weihnacht")) return { tool: "searchTrips", input: { query: "advent" }, text: t.advent };
  if (has("otkaz", "avans", "uplat", "plac", "cancel", "deposit", "storno", "zahlung")) return { tool: "getPolicy", input: {}, text: t.policy };
  if (has("poslovnic", "radno vrijeme", "adres", "kontakt", "telefon", "viber", "office", "opening", "buro", "offnungs"))
    return { tool: "getOffices", input: {}, text: t.offices };
  if (has("prtljag", "kofer", "baggage", "luggage", "gepack")) return { tool: "getFaq", input: { topic: "prtljag" }, text: t.faq };
  const city = CITIES.find((c) => q.includes(normalize(c)) && !["sarajevo", "zenica"].includes(c));
  if (city || has("linij", "autobus za", "karta", "kart", "bus to", "ticket", "fahrkarte", "bus nach"))
    return { tool: "searchLines", input: city ? { to: city } : {}, text: t.lines(city ? city[0].toUpperCase() + city.slice(1) : "") };
  if (has("putovanj", "izlet", "vikend", "shopping", "nova godina", "trip", "reise", "budimpest", "prag", "grcka"))
    return { tool: "searchTrips", input: { query: has("putovanj", "trip", "reise", "izlet") ? undefined : text.slice(0, 40) }, text: t.trips };
  return { text: t.fallback };
}

export function demoResponse(messages: UIMessage[], locale: Locale) {
  const last = [...messages].reverse().find((m) => m.role === "user");
  const text = last?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") ?? "";
  const step = plan(text, locale);
  const tools = buildTools(locale);

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      writer.write({ type: "start" });
      writer.write({ type: "start-step" });
      if ("tool" in step) {
        const toolCallId = `demo-${Date.now()}`;
        writer.write({ type: "tool-input-available", toolCallId, toolName: step.tool, input: step.input });
        const def = tools[step.tool] as unknown as { execute: (input: unknown, opts: unknown) => PromiseLike<unknown> };
        const output = await def.execute(step.input, { toolCallId, messages: [] });
        writer.write({ type: "tool-output-available", toolCallId, output });
      }
      const id = "demo-text";
      writer.write({ type: "text-start", id });
      // malo "kucanja" da izgleda kao stream
      const full = step.text + TXT[locale].demo;
      for (const chunk of full.match(/[\s\S]{1,24}(\s|$)/g) ?? [full]) {
        writer.write({ type: "text-delta", id, delta: chunk });
        await new Promise((r) => setTimeout(r, 15));
      }
      writer.write({ type: "text-end", id });
      writer.write({ type: "finish-step" });
      writer.write({ type: "finish" });
    },
  });
  return createUIMessageStreamResponse({ stream });
}
