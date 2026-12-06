import type { Office } from "@/lib/schemas";

// Podaci sa postojećeg sajta biss-tours.ba (decembar 2026).
export const offices: Office[] = [
  {
    id: "sarajevo",
    city: "Sarajevo",
    address: "Mula Mustafe Bašeskije 8",
    postalCode: "71000",
    hours: {
      mon: { open: "09:00", close: "17:00" },
      tue: { open: "09:00", close: "17:00" },
      wed: { open: "09:00", close: "17:00" },
      thu: { open: "09:00", close: "17:00" },
      fri: { open: "09:00", close: "17:00" },
      sat: { open: "09:00", close: "14:00" },
      sun: null,
    },
    phones: [
      { label: { bs: "Fiksni", en: "Landline", de: "Festnetz" }, number: "033 236 620" },
      { label: { bs: "Mobilni / Viber", en: "Mobile / Viber", de: "Mobil / Viber" }, number: "061 053 132" },
    ],
    viber: "061 053 132",
    whatsapp: "061 053 132",
    email: "agencijasarajevo@biss-tours.ba",
    coords: [43.8594, 18.4296], // TODO: potvrditi s Biss — tačna lokacija ulaza
    licenseNo: "TODO-SA-0000", // TODO: potvrditi s Biss — broj licence poslovnice Sarajevo
    handles: ["ticket", "trip"],
  },
  {
    id: "zenica",
    city: "Zenica",
    address: "Školska 10",
    postalCode: "72000",
    hours: {
      mon: { open: "08:00", close: "17:00" },
      tue: { open: "08:00", close: "17:00" },
      wed: { open: "08:00", close: "17:00" },
      thu: { open: "08:00", close: "17:00" },
      fri: { open: "08:00", close: "17:00" },
      sat: { open: "09:00", close: "15:00" },
      sun: null,
    },
    phones: [
      { label: { bs: "Fiksni", en: "Landline", de: "Festnetz" }, number: "032 245 451" },
      { label: { bs: "Mobilni / Viber", en: "Mobile / Viber", de: "Mobil / Viber" }, number: "061 892 834" },
    ],
    viber: "061 892 834",
    whatsapp: "061 892 834",
    email: "info@biss-tours.ba",
    coords: [44.2017, 17.9078], // TODO: potvrditi s Biss — tačna lokacija ulaza
    licenseNo: "TODO-ZE-0000", // TODO: potvrditi s Biss — broj licence poslovnice Zenica
    handles: ["ticket", "trip", "school", "rental", "complaint"],
  },
];
