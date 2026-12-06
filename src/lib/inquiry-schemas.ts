import { z } from "zod";

/*
 * Sheme formi — iste na klijentu (react-hook-form) i na serveru (Server Action).
 * Poruke grešaka su ključevi iz messages/*.json → forms.errors.*
 */

const phoneRe = /^[+()\d\s/-]{6,20}$/;

export const contactFields = {
  name: z.string().trim().min(2, "required").max(80, "max"),
  phone: z.string().trim().regex(phoneRe, "phone"),
  email: z.union([z.literal(""), z.email("email")]).optional(),
  /** Honeypot: pravi korisnici ga ne vide i ostavljaju prazno */
  website: z.string().max(0).optional(),
  consent: z.literal(true, { error: "consent" }),
};

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date");
const count = (min = 0, max = 60) => z.coerce.number<number>().int().min(min, "min").max(max, "max");

export const ticketSchema = z
  .object({
    lineSlug: z.string(),
    direction: z.enum(["outbound", "inbound"]),
    tripType: z.enum(["oneWay", "return"]),
    date: isoDate,
    returnDate: z.union([z.literal(""), isoDate]).optional(),
    fromStop: z.string().min(1, "required"),
    toStop: z.string().min(1, "required"),
    adults: count(0, 20),
    children: count(0, 20),
    seniors: count(0, 20),
    students: count(0, 20),
    note: z.string().max(1000).optional(),
    ...contactFields,
  })
  .refine((v) => v.adults + v.children + v.seniors + v.students > 0, { message: "passengers", path: ["adults"] })
  .refine((v) => v.tripType === "oneWay" || !v.returnDate || v.returnDate > v.date, {
    message: "dateAfter",
    path: ["returnDate"],
  });
export type TicketInput = z.infer<typeof ticketSchema>;

export const tripBookingSchema = z
  .object({
    tripSlug: z.string(),
    departureDate: isoDate,
    pickup: z.string().min(1, "required"),
    passengers: z.record(z.string(), count(0, 40)),
    note: z.string().max(1000).optional(),
    ...contactFields,
  })
  .refine((v) => Object.entries(v.passengers).some(([k, n]) => k !== "single" && n > 0), {
    message: "min",
    path: ["passengers"],
  });
export type TripBookingInput = z.infer<typeof tripBookingSchema>;

export const schoolSchema = z.object({
  school: z.string().trim().min(2, "required"),
  city: z.string().trim().min(2, "required"),
  level: z.enum(["osnovna", "srednja"]),
  grade: z.string().trim().min(1, "required").max(20),
  students: count(1, 400),
  teachers: count(1, 40),
  month: z.string().min(1, "required"),
  destination: z.string().max(120).optional(),
  durationDays: count(1, 10),
  note: z.string().max(1000).optional(),
  ...contactFields,
});
export type SchoolInput = z.infer<typeof schoolSchema>;

export const rentalSchema = z
  .object({
    origin: z.string().trim().min(2, "required"),
    destination: z.string().trim().min(2, "required"),
    date: isoDate,
    returnDate: z.union([z.literal(""), isoDate]).optional(),
    passengers: count(1, 300),
    type: z.enum(["oneway", "return", "multiday", "airport", "event"]),
    note: z.string().max(1000).optional(),
    ...contactFields,
  })
  .refine((v) => !v.returnDate || v.returnDate >= v.date, { message: "dateAfter", path: ["returnDate"] });
export type RentalInput = z.infer<typeof rentalSchema>;

export const generalSchema = z.object({
  topic: z.enum(["ticket", "trip", "school", "rental", "complaint", "other"]),
  office: z.enum(["sarajevo", "zenica"]),
  message: z.string().trim().min(10, "tooShort").max(2000, "max"),
  ...contactFields,
});
export type GeneralInput = z.infer<typeof generalSchema>;

export const newsletterSchema = z.object({
  email: z.email("email"),
  website: z.string().max(0).optional(),
});

/** Upit koji šalje AI asistent (createInquiry alat). */
export const chatInquirySchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().regex(phoneRe),
  email: z.union([z.literal(""), z.email()]).optional(),
  subject: z.string().max(200),
  details: z.string().max(2000),
  relatedSlug: z.string().optional(),
});

export const inquirySchemas = {
  ticket: ticketSchema,
  trip: tripBookingSchema,
  school: schoolSchema,
  rental: rentalSchema,
  general: generalSchema,
  newsletter: newsletterSchema,
  chat: chatInquirySchema,
} as const;
export type InquiryKind = keyof typeof inquirySchemas;

export type InquiryResult =
  | { ok: true; id: string }
  | { ok: false; error: "validation" | "rateLimit" | "server"; fieldErrors?: Record<string, string> };
