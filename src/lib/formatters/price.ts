import type { AppLocale } from "@/i18n/routing";
import type { Product } from "@/types";

type PriceLabels = { inquiry: string; from: string; perUnit: string };

/** Price split into display parts: `value` is the amount (or the inquiry label), `prefix`/`suffix` are the surrounding words. */
export function formatProductPriceParts(
  product: Product,
  locale: AppLocale,
  labels: PriceLabels,
): { value: string; prefix?: string; suffix?: string; isInquiry: boolean } {
  if (product.priceType === "inquiry") return { value: labels.inquiry, isInquiry: true };

  const formatter = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale, {
    style: "currency",
    currency: product.currency ?? "USD",
    maximumFractionDigits: product.priceType === "fixed" ? 2 : 0,
  });

  if (product.priceType === "fixed" && product.price) {
    return { value: formatter.format(product.price), suffix: labels.perUnit, isInquiry: false };
  }

  if (product.priceType === "range" && product.price && product.priceMax) {
    return { value: `${formatter.format(product.price)} – ${formatter.format(product.priceMax)}`, prefix: labels.from, isInquiry: false };
  }

  return { value: labels.inquiry, isInquiry: true };
}

export function formatProductPrice(product: Product, locale: AppLocale, labels: PriceLabels): string {
  const { value, prefix, suffix } = formatProductPriceParts(product, locale, labels);
  return [prefix, value, suffix].filter(Boolean).join(" ");
}
