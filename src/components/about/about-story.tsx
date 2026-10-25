import { FileCheck2, PackageSearch, Ship, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/components/about/about-format";

const FOUNDED = 2010;
const PILLARS = [
  { key: "sourcing", icon: PackageSearch },
  { key: "trade", icon: Ship },
  { key: "customs", icon: FileCheck2 },
  { key: "logistics", icon: Truck },
] as const;

type AboutStoryProps = { locale: AppLocale; officesCount: number };

export async function AboutStory({ locale, officesCount }: AboutStoryProps) {
  const t = await getTranslations({ locale, namespace: "About" });
  const years = new Date().getFullYear() - FOUNDED;
  const stats = [
    { value: `${formatNumber(years, locale)}+`, label: t("statYears") },
    { value: formatNumber(officesCount, locale), label: t("statOffices") },
    { value: `${formatNumber(40, locale)}+`, label: t("statCountries") },
    { value: formatNumber(4, locale), label: t("statLanguages") },
  ];
  const foundedLabel = formatNumber(FOUNDED, locale);

  return (
    <section className="about-story relative overflow-hidden bg-white py-20 sm:py-28">
      <div aria-hidden="true" className="about-story-grid absolute inset-0" />
      <div className="container-shell relative grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <p className="about-eyebrow">
            <span aria-hidden="true" className="about-eyebrow-dot" />
            {t("storyEyebrow")}
          </p>
          <h2 className="mt-5 text-sm font-extrabold uppercase tracking-[0.2em] text-muted">{t("storyTitle")}</h2>
          <p className="mt-4 text-balance text-3xl font-extrabold leading-[1.35] tracking-tight text-brand-navy sm:text-[2.6rem]">
            {t.rich("storyLead", { hl: (chunks) => <span className="about-highlight">{chunks}</span> })}
          </p>
          <div className="mt-7 grid gap-5 text-base leading-8 text-muted sm:grid-cols-2">
            <p>{t("storyDescription")}</p>
            <p>{t("storyBody")}</p>
          </div>
          <ul className="mt-9 flex flex-wrap gap-2.5">
            {PILLARS.map(({ key, icon: Icon }) => (
              <li key={key} className="about-pillar">
                <Icon aria-hidden="true" className="size-4 text-brand-red" />
                {t(`storyPillars.${key}`)}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative lg:col-span-5">
          <div className="about-story-card relative isolate overflow-hidden rounded-[2rem] p-7 text-white sm:p-9">
            <div aria-hidden="true" className="about-story-card-grid absolute inset-0 -z-10" />
            <div aria-hidden="true" className="about-story-card-aura absolute -z-10" />
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-white/55">{t("storySince")}</p>
            <p className="about-year mt-1">{foundedLabel}</p>

            <div className="about-route mt-6" aria-hidden="true">
              <span className="about-route-node about-route-node-start" />
              <span className="about-route-line">
                <span className="about-route-packet" />
              </span>
              <span className="about-route-node about-route-node-end" />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[0.7rem] font-bold text-white/55">
              <span>{t("storyFounded")}</span>
              <span>{t("timelineNow")}</span>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse bg-brand-navy-dark/60 p-5 backdrop-blur-sm">
                  <dt className="mt-1 text-xs font-bold leading-5 text-white/60">{stat.label}</dt>
                  <dd className="text-3xl font-extrabold tracking-tight">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div aria-hidden="true" className="about-stamp">
            <span>EST.</span>
            <strong>2010</strong>
            <span>ISTANBUL</span>
          </div>
        </div>
      </div>
    </section>
  );
}
