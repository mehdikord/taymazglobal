import "server-only";

import { hasPageContent, sanitizePageHtml } from "@/lib/content/sanitize";
import { prisma } from "@/lib/db/prisma";
import type { LocalizedText } from "@/types";

const EMPTY_LOCALIZED: LocalizedText = { fa: "", en: "", tr: "", ru: "" };

/** محتوای خام (HTML ویرایشگر) همه زبان‌های یک صفحه برای فرم مدیریت. */
export async function getPageContentTranslations(slug: string): Promise<LocalizedText> {
  const page = await prisma.page.findUnique({
    where: { slug },
    select: {
      isActive: true,
      translations: { select: { locale: true, content: true } },
    },
  });

  if (!page || !page.isActive) return { ...EMPTY_LOCALIZED };

  const result = { ...EMPTY_LOCALIZED };
  for (const translation of page.translations) {
    result[translation.locale] = translation.content ?? "";
  }
  return result;
}

/** محتوای امن و آماده نمایش یک صفحه در زبان مشخص؛ در نبود ترجمه، فارسی نمایش داده می‌شود. */
export async function getPageContent(
  slug: string,
  locale: keyof LocalizedText,
): Promise<string> {
  const translations = await getPageContentTranslations(slug);
  const raw = translations[locale] || translations.fa;
  const html = sanitizePageHtml(raw);
  return hasPageContent(html) ? html : "";
}
