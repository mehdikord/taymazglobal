import { Crosshair, Eye, Handshake, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { formatIndex } from "@/components/about/about-format";
import { ABOUT_VALUES } from "@/data/home";
import type { AppLocale } from "@/i18n/routing";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";

/** Icons follow the order of ABOUT_VALUES: precision, transparency, trust. */
const VALUE_ICONS: LucideIcon[] = [Crosshair, Eye, Handshake];
const VALUE_VISUALS = ["target", "layers", "links"] as const;

export async function AboutValues({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: "About" });

  return (
    <section className="about-values relative overflow-hidden bg-surface py-20 sm:py-28">
      <div className="container-shell relative">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="about-eyebrow">
              <span aria-hidden="true" className="about-eyebrow-dot" />
              {t("valuesEyebrow")}
            </p>
            <h2 className="mt-5 text-balance text-4xl font-extrabold tracking-tight text-brand-navy sm:text-5xl">{t("valuesTitle")}</h2>
            <p className="mt-4 text-base leading-8 text-muted sm:text-lg">{t("valuesDescription")}</p>
          </div>
          <p aria-hidden="true" className="about-values-word">{ABOUT_VALUES.map((value) => getLocalizedText(value.title, locale)).join(" · ")}</p>
        </div>

        <ol className="mt-14 grid gap-5 lg:grid-cols-3">
          {ABOUT_VALUES.map((value, index) => {
            const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
            return (
              <li key={value.title.en} className="about-value group">
                <ValueVisual kind={VALUE_VISUALS[index % VALUE_VISUALS.length]} />
                <div className="relative flex items-center justify-between">
                  <span className="about-value-icon">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <span aria-hidden="true" className="about-value-number">{formatIndex(index + 1, locale)}</span>
                </div>
                <h3 className="relative mt-10 text-2xl font-extrabold tracking-tight">{getLocalizedText(value.title, locale)}</h3>
                <p className="about-value-text relative mt-3 text-base leading-8">{getLocalizedText(value.description, locale)}</p>
                <p className="about-value-pledge relative mt-8">
                  <span aria-hidden="true" />
                  {t("valuesPledge")}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function ValueVisual({ kind }: { kind: (typeof VALUE_VISUALS)[number] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className={`about-value-visual about-value-visual-${kind}`}>
      {kind === "target" && (
        <g fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="88" strokeWidth="1" />
          <circle cx="100" cy="100" r="62" strokeWidth="1" strokeDasharray="4 6" className="about-spin" />
          <circle cx="100" cy="100" r="36" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="6" fill="currentColor" />
          <path d="M100 0v40M100 160v40M0 100h40M160 100h40" strokeWidth="1" />
        </g>
      )}
      {kind === "layers" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="30" y="40" width="110" height="80" rx="14" />
          <rect x="50" y="60" width="110" height="80" rx="14" className="about-drift" />
          <rect x="70" y="80" width="110" height="80" rx="14" strokeDasharray="4 6" />
        </g>
      )}
      {kind === "links" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="76" cy="100" r="54" />
          <circle cx="124" cy="100" r="54" className="about-drift" />
          <circle cx="100" cy="100" r="88" strokeDasharray="3 7" className="about-spin" />
        </g>
      )}
    </svg>
  );
}
