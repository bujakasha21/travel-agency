/** "061 053 132" → "+38761053132" (BiH pozivni +387). */
export function toE164(local: string) {
  const digits = local.replace(/\D/g, "");
  if (digits.startsWith("387")) return `+${digits}`;
  return `+387${digits.replace(/^0/, "")}`;
}

export const telHref = (n: string) => `tel:${toE164(n)}`;
export const viberHref = (n: string) => `viber://chat?number=${encodeURIComponent(toE164(n))}`;
export const whatsappHref = (n: string, text?: string) =>
  `https://wa.me/${toE164(n).slice(1)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
