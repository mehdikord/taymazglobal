import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Layers, Lightbulb, MapPin, Route, Target, Trophy } from "lucide-react";

import { formatIndex } from "@/components/about/about-format";
import type { AppLocale } from "@/i18n/routing";
import { lookupCity, type CityGeo } from "@/lib/geo/cities";
import { buildDotsPath, createProjection, fitDotMap } from "@/lib/geo/dot-map";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import type { PortfolioItem } from "@/types";

/** Representative city per market (English country name, lower-case) to pin the market on the map. */
const COUNTRY_HUB: Record<string, string> = {
  "türkiye": "istanbul",
  turkey: "istanbul",
  iran: "tehran",
  uae: "dubai",
  "united arab emirates": "dubai",
  iraq: "baghdad",
  oman: "muscat",
  russia: "moscow",
  china: "beijing",
  turkmenistan: "ashgabat",
  uzbekistan: "tashkent",
  azerbaijan: "baku",
  afghanistan: "kabul",
  germany: "berlin",
};

export function parseRoute(route: string) {
  const match = route.match(/^(.*?)\s*\(([^)]+)\)$/);
  const body = match ? match[1] : route;
  return {
    stops: body.split(/\s*(?:[←→]|->)\s*/).map((stop) => stop.trim()).filter(Boolean),
    mode: match?.[2],
  };
}

const MAP_W = 600;
const MAP_H = 360;

type MapPoint = { label: string; geo: CityGeo };

/** Route stops (from the English route text) when they resolve to known cities, otherwise the market's hub city. */
function resolveMapPoints(item: PortfolioItem, locale: AppLocale): MapPoint[] {
  const localStops = parseRoute(getLocalizedText(item.route, locale)).stops;
  const routeStops = parseRoute(item.route.en).stops
    .map((stop, index) => ({ label: localStops[index] ?? stop, geo: lookupCity(stop) }))
    .filter((point): point is MapPoint => Boolean(point.geo));
  if (routeStops.length >= 2) return routeStops;

  const hub = COUNTRY_HUB[item.country.en.trim().toLowerCase()];
  const geo = hub ? lookupCity(hub) : undefined;
  return geo ? [{ label: getLocalizedText(item.country, locale), geo }] : [];
}

type DossierLabels = {
  title: string;
  caseLabel: string;
  market: string;
  service: string;
  year: string;
  route: string;
  status: string;
  delivered: string;
};

export function PortfolioDossier({ item, locale, labels }: { item: PortfolioItem; locale: AppLocale; labels: DossierLabels }) {
  const points = resolveMapPoints(item, locale);
  const map = points.length ? fitDotMap(points.map((point) => point.geo), MAP_W, MAP_H, { minLonSpan: 34, radius: 2.6 }) : null;
  const projection = map ? createProjection(map) : null;
  const dots = map ? buildDotsPath(map) : "";
  const xy = projection ? points.map((point) => ({ ...point, x: projection.px(point.geo.lon), y: projection.py(point.geo.lat) })) : [];
  const route = getLocalizedText(item.route, locale);
  const rows = [
    { icon: MapPin, label: labels.market, value: getLocalizedText(item.country, locale) },
    { icon: Layers, label: labels.service, value: item.serviceName ? getLocalizedText(item.serviceName, locale) : "" },
    { icon: CalendarDays, label: labels.year, value: formatYear(item.year, locale) },
    { icon: Route, label: labels.route, value: route },
  ].filter((row) => row.value);

  return (
    <div className="pf-dossier">
      <div className="pf-dossier-head">
        <span className="pf-dossier-tab">{labels.title}</span>
        <span className="pf-dossier-code">#{item.slug.split("-").map((part) => part[0]).join("").toUpperCase()}-{item.year}</span>
      </div>

      {map && (
        <div className="pf-dossier-map">
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block h-auto w-full" aria-hidden="true">
            <path d={dots} className="pf-map-dots" />
            {xy.slice(1).map((point, index) => {
              const from = xy[index];
              const mx = (from.x + point.x) / 2;
              const my = (from.y + point.y) / 2 - Math.max(30, Math.hypot(point.x - from.x, point.y - from.y) * 0.3);
              const d = `M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
              return (
                <g key={`${point.label}-${index}`}>
                  <path d={d} className="pf-map-arc" />
                  <path d={d} className="pf-map-arc-flow" />
                </g>
              );
            })}
            {xy.map((point, index) => {
              const isEnd = index === xy.length - 1;
              const width = point.label.length * 10 + 26;
              return (
                <g key={`${point.label}-${index}`} transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}>
                  <circle r="14" className="pf-map-ping" />
                  <circle r={isEnd ? 7 : 5} className={isEnd ? "pf-map-pin-end" : "pf-map-pin"} />
                  <g transform={`translate(${-width / 2} -42)`}>
                    <rect width={width} height="26" rx="13" className={isEnd ? "pf-map-label-end" : "pf-map-label"} />
                    <text x={width / 2} y="17.5" textAnchor="middle" className="pf-map-label-text">{point.label}</text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      <dl className="pf-dossier-rows">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt>
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="pf-dossier-status">
        <span className="pf-dossier-status-icon">
          <CheckCircle2 aria-hidden="true" className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/50">{labels.status}</span>
          <span className="block truncate text-sm font-extrabold">{labels.delivered}</span>
        </span>
        <span aria-hidden="true" className="pf-stamp">{labels.caseLabel}</span>
      </div>
    </div>
  );
}

function formatYear(year: number, locale: AppLocale) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale, { useGrouping: false }).format(year);
}

type PortfolioMetricsProps = {
  metrics: PortfolioItem["metrics"];
  locale: AppLocale;
  year: number;
  yearLabel: string;
};

export function PortfolioMetrics({ metrics, locale, year, yearLabel }: PortfolioMetricsProps) {
  const tiles = [
    ...metrics.map((metric) => ({ value: metric.value, label: getLocalizedText(metric.label, locale) })),
    { value: formatYear(year, locale), label: yearLabel },
  ];

  return (
    <dl className="pf-metrics">
      {tiles.map((tile, index) => (
        <div key={`${tile.label}-${index}`} className="pf-metric">
          <dt>{tile.label}</dt>
          <dd>{tile.value}</dd>
          <span aria-hidden="true" className="pf-metric-index">{formatIndex(index + 1, locale)}</span>
        </div>
      ))}
    </dl>
  );
}

type PortfolioStoryProps = {
  item: PortfolioItem;
  locale: AppLocale;
  stepLabel: string;
  challengeLabel: string;
  solutionLabel: string;
  outcomeLabel: string;
};

export function PortfolioStory({ item, locale, stepLabel, challengeLabel, solutionLabel, outcomeLabel }: PortfolioStoryProps) {
  const blocks = [
    { key: "challenge", icon: Target, label: challengeLabel, text: getLocalizedText(item.challenge, locale) },
    { key: "solution", icon: Lightbulb, label: solutionLabel, text: getLocalizedText(item.solution, locale) },
    { key: "outcome", icon: Trophy, label: outcomeLabel, text: getLocalizedText(item.outcome, locale) },
  ].filter((block) => block.text);

  return (
    <ol className="pf-steps">
      {blocks.map(({ key, icon: Icon, label, text }, index) => (
        <li key={key} className={`pf-step pf-step-${key}`}>
          <span className="pf-step-node">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div className="pf-step-card">
            <p className="pf-step-label">
              {stepLabel} {formatIndex(index + 1, locale)} · {label}
            </p>
            <p className="pf-step-text">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

type PortfolioRouteProps = {
  route: string;
  label: string;
};

export function PortfolioRoute({ route, label }: PortfolioRouteProps) {
  const { stops, mode } = parseRoute(route);
  const isRtl = route.includes("←");
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  if (stops.length === 0) return null;

  return (
    <div className="pf-route">
      <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-red">{label}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {stops.map((stop, index) => (
          <span key={`${stop}-${index}`} className="flex items-center gap-2">
            <span className="rounded-full border border-brand-navy/15 bg-white px-3.5 py-1.5 text-sm font-extrabold text-brand-navy">{stop}</span>
            {index < stops.length - 1 && <Arrow aria-hidden="true" className="size-4 text-brand-red" />}
          </span>
        ))}
        {mode && <span className="rounded-full bg-brand-red px-3 py-1.5 text-xs font-extrabold text-white">{mode}</span>}
      </div>
    </div>
  );
}
