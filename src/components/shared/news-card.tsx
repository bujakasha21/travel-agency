import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsDTO } from "@/lib/data";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/routing";

export function NewsCard({ post }: { post: NewsDTO }) {
  const t = useTranslations("news");
  const locale = useLocale() as Locale;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-border/60">
      <div className="relative aspect-[16/9] bg-muted">
        <Image src={post.image.src} alt={post.image.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-wide text-biss-600 uppercase">
          {t(`categories.${post.category}`)} · <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
        </p>
        <h3 className="mt-2 text-lg leading-snug font-bold">
          <Link href={`/novosti/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{post.excerpt}</p>
      </div>
    </article>
  );
}
