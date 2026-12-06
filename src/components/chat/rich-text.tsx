import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/**
 * Minimalan markdown za odgovore asistenta: [tekst](/putanja), **bold**, _kurziv_, liste i novi redovi.
 * Linkovi su dozvoljeni samo na stranice sajta (počinju s "/"), da model ne može ubaciti vanjski link.
 */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|_([^_]+)_/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1]) {
      const href = m[2];
      out.push(
        href.startsWith("/") && !href.startsWith("//") ? (
          <Link key={k} href={href} className="font-semibold text-navy-900 underline underline-offset-2">
            {m[1]}
          </Link>
        ) : (
          m[1]
        ),
      );
    } else if (m[3]) out.push(<strong key={k}>{m[3]}</strong>);
    else if (m[4]) out.push(<em key={k} className="text-muted-foreground">{m[4]}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, b) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l)))
          return (
            <ul key={b} className="my-1 list-disc space-y-0.5 pl-5">
              {lines.map((l, i) => (
                <li key={i}>{inline(l.replace(/^\s*[-*•]\s+/, ""), `${b}-${i}`)}</li>
              ))}
            </ul>
          );
        return (
          <p key={b} className="my-1 first:mt-0 last:mb-0">
            {lines.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {inline(l, `${b}-${i}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}
