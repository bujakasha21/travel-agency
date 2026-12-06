import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check, Clock, FileDown, GraduationCap, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { TripDTO } from "@/lib/data";
import { RequestOfferButton } from "./request-offer-button";

/** Kartica školskog programa: slika, osnovno, program po danima, šta je uključeno, PDF i upit. */
export function SchoolTripCard({ trip }: { trip: TripDTO }) {
  const t = useTranslations("school");
  const tt = useTranslations("trip");
  const tc = useTranslations("common");
  return (
    <article id={trip.slug} className="scroll-mt-28 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-border/60">
      <div className="grid md:grid-cols-[2fr_3fr]">
        <div className="relative aspect-[4/3] bg-muted md:aspect-auto md:min-h-full">
          <Image src={trip.images[0].src} alt={trip.images[0].alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </div>
        <div className="p-5 sm:p-6">
          <h3 className="text-xl font-bold sm:text-2xl">{trip.title}</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-navy-800">
            <li className="flex items-center gap-1.5">
              <GraduationCap className="size-4 text-navy-600" aria-hidden="true" />
              {t("grades", { grades: trip.grades ?? "" })}
            </li>
            <li className="flex items-center gap-1.5">
              <Clock className="size-4 text-navy-600" aria-hidden="true" />
              {tc("days", { count: trip.durationDays })}
            </li>
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4 text-navy-600" aria-hidden="true" />
              {trip.destinations.join(" · ")}
            </li>
          </ul>
          <p className="mt-3 text-navy-800">{trip.summary}</p>

          <Accordion type="single" collapsible className="mt-4 border-y">
            <AccordionItem value="program">
              <AccordionTrigger className="min-h-12 items-center text-base font-semibold">{tt("program")}</AccordionTrigger>
              <AccordionContent>
                <ol className="space-y-3">
                  {trip.program.map((p) => (
                    <li key={p.day}>
                      <p className="font-semibold text-navy-900">
                        {tt("day", { day: p.day })} — {p.title}
                      </p>
                      <p className="text-navy-800">{p.description}</p>
                    </li>
                  ))}
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="included" className="border-b-0">
              <AccordionTrigger className="min-h-12 items-center text-base font-semibold">{tt("included")}</AccordionTrigger>
              <AccordionContent>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {trip.included.map((x) => (
                    <li key={x} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-ok-700" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="mr-auto font-heading text-lg font-bold text-navy-900">{t("priceOnRequest")}</p>
            {/* TODO: potvrditi s Biss — PDF programi za škole */}
            <Button variant="outline" disabled title={tc("pdfSoon")}>
              <FileDown className="size-4" aria-hidden="true" />
              {tc("pdfSoon")}
            </Button>
            <RequestOfferButton destination={trip.title} level={trip.level ?? "osnovna"} />
          </div>
        </div>
      </div>
    </article>
  );
}
