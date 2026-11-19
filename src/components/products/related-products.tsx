"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { ProductCard } from "@/components/products/product-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { Product } from "@/types";

type RelatedProductsProps = {
  products: Product[];
  locale: AppLocale;
  /** لینک «مشاهده همه» به این دسته (معمولاً دسته‌ی اصلی محصول) فیلتر می‌شود */
  categorySlug?: string;
};

export function RelatedProducts({ products, locale, categorySlug }: RelatedProductsProps) {
  const t = useTranslations("Products");
  const isRtl = locale === "fa";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  if (products.length === 0) return null;

  return (
    <section className="border-t bg-surface py-14 sm:py-16">
      <div className="container-shell">
        <div className="flex items-end justify-between gap-4">
          <SectionHeading
            eyebrow={t("relatedDescription")}
            title={t("relatedTitle")}
            eyebrowClassName="pd-eyebrow"
          />
          <Link
            href={categorySlug ? `/products?category=${encodeURIComponent(categorySlug)}` : "/products"}
            className="group hidden shrink-0 items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-extrabold text-brand-navy transition hover:border-brand-red hover:bg-brand-red hover:text-white sm:inline-flex"
          >
            {t("viewAll")}
            <Arrow aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} locale={locale} variant="compact" />
          ))}
        </div>
      </div>
    </section>
  );
}
