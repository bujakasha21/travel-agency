import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getLines, getOffices, getTrips } from "@/lib/data";
import { site } from "@/lib/site";
import { telHref, viberHref } from "@/lib/phone";
import type { Locale } from "@/i18n/routing";
import { Logo } from "./logo";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/shared/icons";
import { CookieSettingsButton } from "./cookie-banner";

export async function Footer() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const ta = await getTranslations("about.group");
  const tnl = await getTranslations("newsletter");
  const [lines, trips, offices] = await Promise.all([getLines(locale), getTrips(locale), getOffices(locale)]);
  const linkCls =
    "inline-flex min-h-9 items-center text-white/75 hover:text-white hover:underline underline-offset-4";

  return (
    <footer className="mt-auto border-t-4 border-biss-600 bg-navy-950 text-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.3fr_1fr] lg:py-16">
        <div>
          <h2 className="text-xl font-bold text-white">{tnl("title")}</h2>
          <p className="mt-1 text-white/70">{tnl("text")}</p>
        </div>
        <NewsletterForm tone="dark" id="footer-newsletter" />
      </div>

      <div className="border-t border-white/10">
        <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Logo inverted />
            <p className="mt-4 text-sm leading-relaxed text-white/70">{t("about")}</p>
            <div className="mt-5 flex gap-1">
              {[
                { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
                { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
                { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (${t("follow")})`}
                  className="inline-flex size-11 items-center justify-center rounded-md text-white/75 hover:bg-white/10 hover:text-white"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-labelledby="f-lines">
            <h2 id="f-lines" className="text-sm font-semibold tracking-wide text-white uppercase">
              {t("lines")}
            </h2>
            <ul className="mt-3 text-sm">
              {lines
                .filter((l) => l.popular)
                .map((l) => (
                  <li key={l.slug}>
                    <Link href={`/linije/${l.slug}`} className={linkCls}>
                      {l.from} – {l.to}
                    </Link>
                  </li>
                ))}
              <li>
                <Link href="/linije" className={`${linkCls} font-semibold text-white`}>
                  {t("allLines")} →
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="f-trips">
            <h2 id="f-trips" className="text-sm font-semibold tracking-wide text-white uppercase">
              {t("trips")}
            </h2>
            <ul className="mt-3 text-sm">
              {trips
                .filter((x) => x.featured)
                .slice(0, 5)
                .map((x) => (
                  <li key={x.slug}>
                    <Link href={`/putovanja/${x.slug}`} className={linkCls}>
                      {x.title}
                    </Link>
                  </li>
                ))}
              <li>
                <Link href="/ekskurzije" className={linkCls}>
                  {tn("school")}
                </Link>
              </li>
              <li>
                <Link href="/putovanja" className={`${linkCls} font-semibold text-white`}>
                  {t("allTrips")} →
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-white uppercase">{t("offices")}</h2>
            <ul className="mt-3 space-y-4 text-sm text-white/75">
              {offices.map((o) => (
                <li key={o.id}>
                  <p className="font-semibold text-white">{o.city}</p>
                  <p>
                    {o.address}, {o.postalCode} {o.city}
                  </p>
                  {o.phones.map((p) => (
                    <a key={p.number} href={telHref(p.number)} className={`${linkCls} mr-3`}>
                      {p.number}
                    </a>
                  ))}
                  <a href={viberHref(o.viber)} className={linkCls}>
                    Viber
                  </a>
                  <br />
                  <a href={`mailto:${o.email}`} className={linkCls}>
                    {o.email}
                  </a>
                </li>
              ))}
              <li>
                <span className="text-white">{t("complaints")}: </span>
                <a href={telHref(site.complaintsPhone)} className={linkCls}>
                  {site.complaintsPhone}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-white uppercase">{t("group")}</h2>
            <ul className="mt-3 text-sm">
              {(["hotel", "cleaning", "service"] as const).map((k) => (
                <li key={k}>
                  <Link href="/o-nama#biss-grupa" className={linkCls}>
                    {ta(`${k}.name`)}
                  </Link>
                </li>
              ))}
            </ul>
            <h2 className="mt-6 text-sm font-semibold tracking-wide text-white uppercase">{t("legal")}</h2>
            <ul className="mt-3 text-sm">
              <li>
                <Link href="/o-nama" className={linkCls}>
                  {tn("about")}
                </Link>
              </li>
              <li>
                <Link href="/novosti" className={linkCls}>
                  {tn("news")}
                </Link>
              </li>
              <li>
                <Link href="/uslovi" className={linkCls}>
                  {tn("terms")}
                </Link>
              </li>
              <li>
                <Link href="/privatnost" className={linkCls}>
                  {tn("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/kolacici" className={linkCls}>
                  {tn("cookies")}
                </Link>
              </li>
              <li>
                <CookieSettingsButton className={linkCls} />
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <p className="flex items-center gap-3">
            <span className="rounded-md border border-white/20 px-2 py-1 font-semibold text-white/80">
              ISO 9001:2015
            </span>
            <span className="rounded-md border border-white/20 px-2 py-1 font-semibold text-white/80">
              UTA
            </span>
            <span>{t("certified")}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
