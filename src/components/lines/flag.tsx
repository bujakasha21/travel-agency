/** Emoji zastava iz ISO koda (BA → 🇧🇦). Na Windowsu se prikazuju slova, što je i dalje čitljivo. */
export function Flag({ country, className }: { country: string; className?: string }) {
  const emoji = country
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join("");
  return (
    <span role="img" aria-label={country} title={country} className={className}>
      {emoji}
    </span>
  );
}
