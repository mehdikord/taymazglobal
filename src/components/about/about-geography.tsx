import { Building2, Globe2, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { formatIndex, formatNumber } from "@/components/about/about-format";
import type { AppLocale } from "@/i18n/routing";
import { lookupCity, type CityGeo } from "@/lib/geo/cities";
import { buildDotsPath, createProjection, fitDotMap } from "@/lib/geo/dot-map";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import { cn } from "@/lib/utils";
import type { Office } from "@/types";

const MAP_W = 1000;
const MAP_H = 640;

type AboutGeographyProps = { locale: AppLocale; offices: Office[] };

export async function AboutGeography({ locale, offices }: AboutGeographyProps) {
  const t = await getTranslations({ locale, namespace: "About" });
  const sorted = [...offices].sort((a, b) => Number(b.isHeadOffice) - Number(a.isHeadOffice));
  const geos = sorted.map((office) => lookupCity(office.city.en));
  const map = fitDotMap(geos.filter((geo): geo is CityGeo => Boolean(geo)), MAP_W, MAP_H, { minLonSpan: 44, radius: 3 });
  const { px, py } = createProjection(map);
  const dots = buildDotsPath(map);
  const points = sorted.flatMap((office, index) => {
    const geo = geos[index];
    return geo ? [{ office, index, x: px(geo.lon), y: py(geo.lat) }] : [];
  });
  const hub = points.find((point) => point.office.isHeadOffice) ?? points[0];

  return (
    <section className="about-geo relative isolate overflow-hidden py-20 text-white sm:py-28">
      <div aria-hidden="true" className="about-team-grid absolute inset-0 -z-10" />
      <div aria-hidden="true" className="about-team-aura about-team-aura-two -z-10" />

      <div className="container-shell grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="about-eyebrow about-eyebrow-dark">
            <span aria-hidden="true" className="about-eyebrow-dot" />
            {t("geographyEyebrow")}
          </p>
          <h2 className="mt-5 text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">{t("geographyTitle")}</h2>
          <p className="mt-5 text-base leading-8 text-white/70 sm:text-lg">{t("geographyDescription")}</p>

          <ol className="mt-9 space-y-2.5">
            {sorted.map((office, index) => (
              <li key={office.id} className={cn("about-geo-office", office.isHeadOffice && "about-geo-office-hq")}>
                <span className="about-geo-office-index">{formatIndex(index + 1, locale)}</span>
                <span className="about-geo-office-icon">
                  {office.isHeadOffice ? <Building2 aria-hidden="true" className="size-4" /> : <MapPin aria-hidden="true" className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-extrabold">{getLocalizedText(office.city, locale)}</span>
                  <span className="block truncate text-xs font-bold text-white/55">{getLocalizedText(office.country, locale)}</span>
                </span>
                <span className="about-geo-office-tag">{office.isHeadOffice ? t("geographyHq") : t("geographyBranch")}</span>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="about-team-stat">
              <strong>{formatNumber(offices.length, locale)}</strong>
              <span>{t("officesCount")}</span>
            </div>
            <div className="about-team-stat">
              <strong>{formatNumber(40, locale)}+</strong>
              <span>{t("geographyPartners")}</span>
            </div>
          </div>
        </div>

        <figure className="about-geo-map">
          <figcaption className="about-geo-live">
            <span aria-hidden="true" />
            {t("geographyLive")}
          </figcaption>
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={t("geographyTitle")} className="block h-auto w-full">
            <defs>
              <radialGradient id="about-geo-glow">
                <stop offset="0%" stopColor="#fc1422" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fc1422" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path d={dots} className="about-geo-dots" />
            {hub &&
              points
                .filter((point) => point !== hub)
                .map((point, index) => {
                  const mx = (hub.x + point.x) / 2;
                  const my = (hub.y + point.y) / 2 - Math.max(40, Math.hypot(point.x - hub.x, point.y - hub.y) * 0.35);
                  const d = `M${hub.x.toFixed(1)} ${hub.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
                  return (
                    <g key={point.office.id}>
                      <path d={d} className="about-geo-arc" />
                      <path d={d} className="about-geo-arc-flow" style={{ animationDelay: `${index * 0.6}s` }} />
                    </g>
                  );
                })}
            {points.map((point) => {
              const isHub = point === hub;
              const label = getLocalizedText(point.office.city, locale);
              const labelWidth = label.length * 13 + 30;
              const crowdedAbove = points.some((other) => other !== point && Math.abs(other.x - point.x) < labelWidth && other.y < point.y && point.y - other.y < 90);
              const labelY = crowdedAbove ? (isHub ? 26 : 18) : isHub ? -58 : -48;
              return (
                <g key={point.office.id} transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}>
                  {isHub && <circle r="70" fill="url(#about-geo-glow)" />}
                  <circle r={isHub ? 16 : 11} className="about-geo-ping" />
                  <circle r={isHub ? 9 : 6} className={isHub ? "about-geo-marker-hub" : "about-geo-marker"} />
                  <g transform={`translate(${-labelWidth / 2} ${labelY})`}>
                    <rect width={labelWidth} height="32" rx="16" className={isHub ? "about-geo-label-hub" : "about-geo-label"} />
                    <text x={labelWidth / 2} y="21" textAnchor="middle" className="about-geo-label-text">{label}</text>
                  </g>
                </g>
              );
            })}
          </svg>
          <div aria-hidden="true" className="about-geo-legend">
            <span><i className="about-geo-legend-hub" />{t("geographyHq")}</span>
            <span><i />{t("geographyBranch")}</span>
            <span><Globe2 className="size-3.5" />{formatNumber(40, locale)}+ {t("geographyPartners")}</span>
          </div>
        </figure>
      </div>
    </section>
  );
}
