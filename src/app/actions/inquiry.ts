"use server";

import { getLocale } from "next-intl/server";
import { inquirySchemas, type InquiryKind, type InquiryResult } from "@/lib/inquiry-schemas";
import { saveInquiry } from "@/lib/inquiries";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Jedna Server Action za sve forme. Validacija se ponavlja na serveru (klijentu ne vjerujemo),
 * honeypot polje "website" tiho odbacuje botove (vraćamo "uspjeh" bez snimanja).
 */
export async function submitInquiry(
  kind: Exclude<InquiryKind, "chat">,
  payload: unknown,
): Promise<InquiryResult> {
  const ip = await clientIp();
  if (!rateLimit(`form:${ip}`, 8, 10 * 60_000).ok) return { ok: false, error: "rateLimit" };

  const schema = inquirySchemas[kind];
  if (!schema) return { ok: false, error: "validation" };
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "validation", fieldErrors };
  }

  const data = parsed.data as Record<string, unknown>;
  if (typeof data.website === "string" && data.website.length > 0) return { ok: true, id: "BT-0000-0000" };

  try {
    const id = await saveInquiry(kind, data, await getLocale());
    return { ok: true, id };
  } catch (e) {
    console.error("[inquiry] greška pri slanju", e);
    return { ok: false, error: "server" };
  }
}
