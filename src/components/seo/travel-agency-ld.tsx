import { getOffices, getReviews } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { JsonLd } from "@/components/shared/json-ld";
import { site } from "@/lib/site";
import { toE164 } from "@/lib/phone";
import { localizedUrl } from "@/lib/seo";

const DAY: Record<string, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

/** TravelAgency (firma) + poslovnice kao `department` s adresom, radnim vremenom i koordinatama. */
export async function TravelAgencyLd({ locale }: { locale: Locale }) {
  const [offices, { rating, count }] = await Promise.all([getOffices(locale), getReviews()]);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "TravelAgency",
        "@id": `${site.url}/#organization`,
        name: site.name,
        legalName: site.legalName,
        url: localizedUrl(locale, "/"),
        logo: `${site.url}/images/biss/logo.png`,
        foundingDate: String(site.founded),
        sameAs: Object.values(site.social),
        // TODO: potvrditi s Biss — ocjena je demo (vidi DECISIONS.md); ukloniti ili povezati s Google API-jem prije objave
        ...(site.demoData ? {} : { aggregateRating: { "@type": "AggregateRating", ratingValue: rating, reviewCount: count } }),
        department: offices.map((o) => ({
          "@type": "TravelAgency",
          name: `${site.name} ${o.city}`,
          telephone: toE164(o.phones[0].number),
          email: o.email,
          address: { "@type": "PostalAddress", streetAddress: o.address, postalCode: o.postalCode, addressLocality: o.city, addressCountry: "BA" },
          geo: { "@type": "GeoCoordinates", latitude: o.coords[0], longitude: o.coords[1] },
          openingHoursSpecification: Object.entries(o.hours)
            .filter(([, h]) => h)
            .map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY[d], opens: h!.open, closes: h!.close })),
        })),
      }}
    />
  );
}
