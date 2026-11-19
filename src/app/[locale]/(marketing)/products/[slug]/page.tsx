import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Handshake,
  MapPinned,
  PackageCheck,
  Radar,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";

import { formatIndex } from "@/components/about/about-format";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductOrderCta, ProductStickyBar } from "@/components/products/product-order";
import { CategoryIcon, ProductShowcase } from "@/components/products/product-showcase";
import { ProductSpecs } from "@/components/products/product-specs";
import { RelatedProducts } from "@/components/products/related-products";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatProductPrice, formatProductPriceParts } from "@/lib/formatters/price";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import { getProductBySlug, getRelatedProducts } from "@/lib/repositories/products";

type ProductDetailPageProps = { params: Promise<{ locale: AppLocale; slug: string }> };

const TRUST: { key: "quality" | "suppliers" | "tracking"; icon: LucideIcon }[] = [
  { key: "quality", icon: ShieldCheck },
  { key: "suppliers", icon: BadgeCheck },
  { key: "tracking", icon: Radar },
];

const INCLUDED: { key: "sourcing" | "inspection" | "documents" | "logistics"; icon: LucideIcon }[] = [
  { key: "sourcing", icon: Handshake },
  { key: "inspection", icon: SearchCheck },
  { key: "documents", icon: FileCheck2 },
  { key: "logistics", icon: Truck },
];

const PROCESS: { key: "request" | "quote" | "contract" | "delivery"; icon: LucideIcon }[] = [
  { key: "request", icon: FileText },
  { key: "quote", icon: ClipboardCheck },
  { key: "contract", icon: PackageCheck },
  { key: "delivery", icon: MapPinned },
];

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: getLocalizedText(product.title, locale),
    description: getLocalizedText(product.summary, locale),
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations({ locale, namespace: "Products" });
  const related = await getRelatedProducts(product);
  const categoryTitle = product.categoryTitle ? getLocalizedText(product.categoryTitle, locale) : null;
  const categoryTrail = product.categoryPath ?? [];
  // آیکون از دسته‌ی ریشه گرفته می‌شود تا محصولات زیردسته‌ها هم آیکون درست داشته باشند
  const iconSlug = categoryTrail[0]?.slug ?? product.categorySlug;
  const parentTrail = categoryTrail.slice(0, -1).map((item) => getLocalizedText(item.title, locale));
  const title = getLocalizedText(product.title, locale);
  const summary = getLocalizedText(product.summary, locale);
  const description = getLocalizedText(product.description, locale);
  const specs = product.specs.map((spec) => ({ label: getLocalizedText(spec.label, locale), value: getLocalizedText(spec.value, locale) }));
  const priceLabels = { inquiry: t("priceInquiry"), from: t("priceFrom"), perUnit: t("pricePerUnit") };
  const price = formatProductPriceParts(product, locale, priceLabels);
  const priceLabel = formatProductPrice(product, locale, priceLabels);

  return (
    <>
      <section className="pd-hero relative overflow-hidden pb-14 pt-4 sm:pb-20">
        <div aria-hidden="true" className="pd-hero-grid absolute inset-0" />
        <div className="container-shell relative">
          <Breadcrumbs
            label={t("breadcrumbLabel")}
            items={[
              { href: "/", label: t("breadcrumbHome") },
              { href: "/products", label: t("breadcrumbProducts") },
              ...categoryTrail.map((item) => ({
                href: `/products?category=${encodeURIComponent(item.slug)}`,
                label: getLocalizedText(item.title, locale),
              })),
              { label: title },
            ]}
          />

          <div className="mt-4 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
              <ProductGallery
                media={product.media}
                locale={locale}
                videoLabel={t("videoPlaceholder")}
                fallback={
                  <ProductShowcase
                    title={title}
                    categorySlug={iconSlug}
                    categoryTitle={categoryTitle}
                    specs={specs}
                    verifiedLabel={t("showcaseVerified")}
                    worldwideLabel={t("showcaseWorldwide")}
                  />
                }
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {categoryTitle && (
                  <Link
                    href={`/products?category=${encodeURIComponent(product.categorySlug)}`}
                    className="pd-chip pd-chip-navy transition-opacity hover:opacity-85"
                  >
                    <CategoryIcon slug={iconSlug} aria-hidden="true" className="size-3.5" />
                    {parentTrail.length > 0 && (
                      <span className="font-semibold opacity-60">{parentTrail.join(" / ")} /</span>
                    )}
                    {categoryTitle}
                  </Link>
                )}
                <span className="pd-chip">{product.type === "physical" ? t("typePhysical") : t("typeService")}</span>
                {product.featured && (
                  <span className="pd-chip pd-chip-red">
                    <Sparkles aria-hidden="true" className="size-3.5" />
                    {t("featured")}
                  </span>
                )}
                <span className="pd-chip pd-chip-success">
                  <span aria-hidden="true" className="pd-live-dot" />
                  {t("available")}
                </span>
              </div>

              <h1 className="mt-5 text-balance text-4xl font-extrabold tracking-tight text-brand-navy sm:text-5xl">{title}</h1>
              {summary && <p className="mt-4 text-lg leading-8 text-muted">{summary}</p>}

              <div className="pd-price mt-7">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">{price.isInquiry ? t("priceLabel") : t("priceCaption")}</p>
                  <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    {price.prefix && <span className="text-sm font-bold text-white/60">{price.prefix}</span>}
                    <span className="text-3xl font-extrabold tracking-tight sm:text-4xl">{price.value}</span>
                    {price.suffix && <span className="text-sm font-bold text-white/60">{price.suffix}</span>}
                  </p>
                  <p className="mt-3 text-xs leading-6 text-white/55">{t("priceNote")}</p>
                </div>
                <span aria-hidden="true" className="pd-price-icon">
                  <CategoryIcon slug={iconSlug} className="size-7" strokeWidth={1.6} />
                </span>
              </div>

              {specs.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted">{t("keySpecs")}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-3">
                    {specs.slice(0, 4).map((spec) => (
                      <div key={spec.label} className="pd-spec-tile">
                        <dt>{spec.label}</dt>
                        <dd>{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {product.tags.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <li key={getLocalizedText(tag, locale)} className="pd-tag">
                      #{getLocalizedText(tag, locale)}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-7">
                <ProductOrderCta productSlug={product.slug} primaryLabel={t("orderCta")} secondaryLabel={t("inquiryCta")} />
              </div>

              <ul className="pd-trust mt-7">
                {TRUST.map(({ key, icon: Icon }) => (
                  <li key={key}>
                    <Icon aria-hidden="true" className="size-4 text-brand-red" />
                    {t(`trust.${key}`)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-16 sm:py-20">
        <div className="container-shell grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div className="min-w-0">
            <p className="pd-eyebrow">{t("overviewEyebrow")}</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">{t("overviewTitle")}</h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{description || summary}</p>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted/80">{t("specsDescription")}</p>
            <div className="mt-8">
              <ProductSpecs specs={product.specs} locale={locale} title={t("specsTitle")} emptyLabel={t("specsEmpty")} />
            </div>
          </div>

          <aside className="pd-included">
            <div aria-hidden="true" className="pd-included-grid" />
            <p className="pd-eyebrow pd-eyebrow-dark">{t("includedEyebrow")}</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{t("includedTitle")}</h2>
            <ul className="mt-8 space-y-3">
              {INCLUDED.map(({ key, icon: Icon }) => (
                <li key={key} className="pd-included-item">
                  <span className="pd-included-icon">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span>
                    <span className="block text-base font-extrabold">{t(`included.${key}.title`)}</span>
                    <span className="mt-1 block text-sm leading-6 text-white/60">{t(`included.${key}.text`)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-shell">
          <div className="mx-auto max-w-2xl text-center">
            <p className="pd-eyebrow justify-center">{t("processEyebrow")}</p>
            <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">{t("processTitle")}</h2>
          </div>
          <ol className="pd-process mt-12">
            {PROCESS.map(({ key, icon: Icon }, index) => (
              <li key={key} className="pd-step">
                <div className="pd-step-head">
                  <span className="pd-step-icon">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="pd-step-line" aria-hidden="true" />
                </div>
                <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-red">
                  {t("stepLabel")} {formatIndex(index + 1, locale)}
                </p>
                <h3 className="mt-2 text-lg font-extrabold text-brand-navy">{t(`process.${key}.title`)}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{t(`process.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <RelatedProducts products={related} locale={locale} categorySlug={iconSlug} />

      <div className="pb-24 lg:pb-0">
        <ProductStickyBar productSlug={product.slug} title={title} priceLabel={priceLabel} orderLabel={t("orderCta")} />
      </div>
    </>
  );
}
