import type { AppLocale } from "@/i18n/routing";

export const INTL_NUMBER_LOCALE: Record<AppLocale, string> = { fa: "fa-IR", en: "en-GB", tr: "tr-TR", ru: "ru-RU" };

export function formatNumber(value: number, locale: AppLocale) {
  return new Intl.NumberFormat(INTL_NUMBER_LOCALE[locale], { useGrouping: false }).format(value);
}

export function formatIndex(value: number, locale: AppLocale) {
  return new Intl.NumberFormat(INTL_NUMBER_LOCALE[locale], { minimumIntegerDigits: 2, useGrouping: false }).format(value);
}
