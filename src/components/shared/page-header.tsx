import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

export function PageHeader({
  title,
  intro,
  crumbs,
  locale,
  children,
}: {
  title: string;
  intro?: string;
  crumbs: Crumb[];
  locale: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b bg-white">
      <div className="container-page py-8 sm:py-10">
        <Breadcrumbs items={crumbs} locale={locale} />
        <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">{title}</h1>
        <span className="mt-4 block h-1 w-14 rounded-full bg-biss-600" aria-hidden="true" />
        {intro && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

export function SectionHeading({
  title,
  text,
  action,
  id,
  eyebrow,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
  id?: string;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 id={id} className="text-3xl leading-none sm:text-4xl">
          {title}
        </h2>
        {text && <p className="mt-2 max-w-2xl text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}
