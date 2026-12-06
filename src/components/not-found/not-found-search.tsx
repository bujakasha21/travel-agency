"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalize } from "@/lib/schedule";

/** Ako upit liči na grad s linije → pretraga linija, inače pretraga putovanja. */
export function NotFoundSearch({ lineCities }: { lineCities: string[] }) {
  const t = useTranslations("notFound");
  const tc = useTranslations("common");
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className="mx-auto mt-8 flex max-w-lg gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const query = q.trim();
        if (!query) return;
        const n = normalize(query);
        const isLine = lineCities.some((c) => normalize(c).includes(n) || n.includes(normalize(c)));
        router.push(isLine ? `/linije?do=${encodeURIComponent(query)}` : `/putovanja?q=${encodeURIComponent(query)}`);
      }}
    >
      <label htmlFor="nf-q" className="sr-only">
        {t("searchLabel")}
      </label>
      <Input id="nf-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPlaceholder")} className="h-12 bg-white text-base" />
      <Button type="submit" size="lg" className="h-12">
        <Search className="size-4" aria-hidden="true" />
        {tc("search")}
      </Button>
    </form>
  );
}
