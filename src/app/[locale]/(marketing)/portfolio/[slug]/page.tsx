import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Layers, MapPin, Quote } from "lucide-react";

import { CtaSection } from "@/components/home/cta-section";
import { PortfolioGallery } from "@/components/portfolio/portfolio-gallery";
import { PortfolioDossier, PortfolioMetrics, PortfolioRoute, PortfolioStory } from "@/components/portfolio/portfolio-detail-sections";
import { RelatedPortfolio } from "@/components/portfolio/related-portfolio";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import { getPortfolioBySlug, getRelatedPortfolio } from "@/lib/repositories/portfolio";
import { getServiceBySlug } from "@/lib/repositories/services";

type PortfolioDetailPageProps = { params: Promise<{ locale: AppLocale; slug: string }> };

export async function generateMetadata({ params }: PortfolioDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await getPortfolioBySlug(slug);
  if (!item) return {};
  return {
    title: getLocalizedText(item.title, locale),
    description: getLocalizedText(item.summary, locale),
  };
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const item = await getPortfolioBySlug(slug);
  if (!item) notFound();

  const t = await getTranslations({ locale, namespace: "Portfolio" });
  const home = await getTranslations({ locale, namespace: "Home" });
  const common = await getTranslations({ locale, namespace: "Common" });
  const [related, service] = await Promise.all([getRelatedPortfolio(item), getServiceBySlug(item.serviceSlug)]);
  const title = getLocalizedText(item.title, locale);
  const country = getLocalizedText(item.country, locale);
  const outcome = getLocalizedText(item.outcome, locale);
  const route = getLocalizedText(item.route, locale);
  const serviceTitle = service ? getLocalizedText(service.title, locale) : item.serviceName ? getLocalizedText(item.serviceName, locale) : "";
  const isRtl = locale === "fa";
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const LinkArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  return (
    <>
      <section className="pf-hero relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="pf-hero-grid absolute inset-0 -z-10" />
        <div aria-hidden="true" className="pf-hero-aura pf-hero-aura-one -z-10" />
        <div aria-hidden="true" className="pf-hero-aura pf-hero-aura-two -z-10" />

        <div className="container-shell grid items-center gap-12 pb-28 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:pb-36">
          <div className="min-w-0">
            <Link href="/portfolio" className="group inline-flex items-center gap-2 text-sm font-bold text-white/65 transition-colors hover:text-white">
              <BackArrow aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
              {t("viewAll")}
            </Link>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="pf-chip pf-chip-red">{t("caseLabel")}</span>
              {country && (
                <span className="pf-chip">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  {country}
                </span>
              )}
              {serviceTitle && (
                <span className="pf-chip">
                  <Layers aria-hidden="true" className="size-3.5" />
                  {serviceTitle}
                </span>
              )}
            </div>

            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.5rem]">{title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">{getLocalizedText(item.summary, locale)}</p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/contact" className="pf-btn pf-btn-primary focus-ring">
                {t("similarCta")}
                <LinkArrow aria-hidden="true" className="size-4" />
              </Link>
              <Link href="/portfolio" className="pf-btn pf-btn-ghost focus-ring">
                {t("viewAll")}
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <PortfolioDossier
              item={item}
              locale={locale}
              labels={{
                title: t("dossierTitle"),
                caseLabel: t("caseLabel"),
                market: t("dossierMarket"),
                service: t("dossierService"),
                year: t("dossierYear"),
                route: t("dossierRoute"),
                status: t("dossierStatus"),
                delivered: t("statusDelivered"),
              }}
            />
          </div>
        </div>
      </section>

      <div className="container-shell relative z-10 -mt-16 lg:-mt-20">
        <PortfolioMetrics metrics={item.metrics} locale={locale} year={item.year} yearLabel={t("metricYear")} />
      </div>

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="pf-eyebrow">{t("storyEyebrow")}</p>
            <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">{t("storyTitle")}</h2>
            <p className="mt-4 text-base leading-8 text-muted">{t("storyDescription")}</p>

            {route && (
              <div className="mt-8">
                <PortfolioRoute route={route} label={t("routeLabel")} />
              </div>
            )}

            {service && (
              <Link href={`/services/${service.slug}`} className="pf-service-link group focus-ring">
                <span className="pf-service-icon">
                  <Layers aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-muted">{t("serviceUsed")}</span>
                  <span className="mt-0.5 block truncate text-base font-extrabold text-brand-navy">{serviceTitle}</span>
                </span>
                <span className="pf-service-cta">
                  {t("viewService")}
                  <LinkArrow aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5" />
                </span>
              </Link>
            )}
          </div>

          <div className="min-w-0">
            <PortfolioStory
              item={item}
              locale={locale}
              stepLabel={t("stepLabel")}
              challengeLabel={t("challenge")}
              solutionLabel={t("solution")}
              outcomeLabel={t("outcome")}
            />
          </div>
        </div>
      </section>

      {outcome && (
        <section className="pb-16 sm:pb-24">
          <div className="container-shell">
            <figure className="pf-result">
              <div aria-hidden="true" className="pf-hero-grid absolute inset-0 -z-10" />
              <Quote aria-hidden="true" className="pf-result-quote" />
              <p className="pf-eyebrow pf-eyebrow-dark">{t("resultEyebrow")}</p>
              <blockquote className="mt-5 max-w-4xl text-balance text-3xl font-extrabold leading-[1.3] tracking-tight sm:text-[2.6rem]">{outcome}</blockquote>
              <figcaption className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold text-white/60">
                <span className="text-white">{title}</span>
                {country && <span aria-hidden="true">•</span>}
                {country && <span>{country}</span>}
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {item.gallery.length > 0 && (
        <section className="bg-surface py-16 sm:py-20">
          <div className="container-shell">
            <p className="pf-eyebrow">{t("galleryEyebrow")}</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">{t("galleryTitle")}</h2>
            <p className="mt-3 text-base leading-8 text-muted">{t("galleryDescription")}</p>
            <div className="mt-8">
              <PortfolioGallery
                gallery={item.gallery}
                locale={locale}
                closeLabel={common("closeMenu")}
                openLabel={t("openGallery")}
                videoLabel={t("videoLabel")}
              />
            </div>
          </div>
        </section>
      )}

      <RelatedPortfolio items={related} locale={locale} />

      <CtaSection title={t("similarTitle")} description={t("similarText")} primaryLabel={home("cta.primary")} secondaryLabel={home("cta.secondary")} />
    </>
  );
}
