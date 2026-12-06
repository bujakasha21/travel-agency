import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { Resend } from "resend";
import type { InquiryKind } from "./inquiry-schemas";

const FILE = path.join(process.cwd(), "data", "inquiries.json");

const SUBJECTS: Record<InquiryKind, string> = {
  ticket: "Rezervacija autobuske karte",
  trip: "Rezervacija putovanja",
  school: "Upit za ekskurziju",
  rental: "Upit za najam autobusa",
  general: "Opšti upit",
  newsletter: "Prijava na newsletter",
  chat: "Upit preko AI asistenta",
};

type Stored = {
  id: string;
  kind: InquiryKind;
  createdAt: string;
  locale: string;
  data: Record<string, unknown>;
};

async function readAll(): Promise<Stored[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Stored[];
  } catch {
    return [];
  }
}

/** Broj upita u obliku BT-2026-0042. */
async function nextId(existing: number, sequential: boolean) {
  const year = new Date().getFullYear();
  // Bez baze u Resend režimu nemamo brojač, pa je broj nasumičan (TODO: sekvenca iz baze)
  const seq = sequential ? existing + 1 : Math.floor(Math.random() * 9000) + 1000;
  return `BT-${year}-${String(seq).padStart(4, "0")}`;
}

function toText(kind: InquiryKind, id: string, data: Record<string, unknown>) {
  const rows = Object.entries(data)
    .filter(([k]) => !["website", "consent"].includes(k))
    .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v ?? "")}`);
  return `${SUBJECTS[kind]} — ${id}\n\n${rows.join("\n")}`;
}

/**
 * Snima upit: Resend mejl ako postoji RESEND_API_KEY, inače data/inquiries.json + log.
 * TODO: kad dođe CMS/baza, upite snimati u kolekciju "inquiries" (i dalje slati mejl).
 */
export async function saveInquiry(kind: InquiryKind, data: Record<string, unknown>, locale: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_EMAIL;
  const all = await readAll();
  const id = await nextId(all.length, !(apiKey && to));
  const record: Stored = { id, kind, createdAt: new Date().toISOString(), locale, data };

  if (apiKey && to) {
    const resend = new Resend(apiKey);
    const replyTo = typeof data.email === "string" && data.email ? data.email : undefined;
    const { error } = await resend.emails.send({
      from: "Biss Tours web <web@biss-tours.ba>", // TODO: potvrditi s Biss — domena verifikovana u Resendu
      to,
      replyTo,
      subject: `${SUBJECTS[kind]} ${id}`,
      text: toText(kind, id, data),
    });
    if (error) throw new Error(`Resend: ${error.message}`);
    return id;
  }

  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify([...all, record], null, 2));
  } catch (e) {
    // npr. read-only fajl sistem na serverless hostingu — upit ostaje bar u logu
    console.warn("[inquiry] nije upisano u data/inquiries.json:", e);
  }
  console.info(`[inquiry] ${id} (${kind}) — demo režim bez RESEND_API_KEY\n${toText(kind, id, data)}`);
  return id;
}
