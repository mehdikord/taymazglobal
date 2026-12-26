"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { revalidateFrontend } from "@/lib/admin/crud";
import { getCurrentAdmin } from "@/lib/admin/session";
import { PAGE_CONTENT_SLUGS } from "@/lib/content/pages";
import { sanitizePageHtml } from "@/lib/content/sanitize";
import { prisma } from "@/lib/db/prisma";
import { routing } from "@/i18n/routing";

const LOCALES = routing.locales;

const contentSchema = z.object({
  fa: z.string().max(500_000),
  en: z.string().max(500_000),
  tr: z.string().max(500_000),
  ru: z.string().max(500_000),
});

export type PageContentValues = z.infer<typeof contentSchema>;

export async function savePageContent(slug: string, values: PageContentValues) {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false as const, error: "ابتدا وارد شوید." };

  if (!(PAGE_CONTENT_SLUGS as readonly string[]).includes(slug)) {
    return { ok: false as const, error: "صفحه مورد نظر یافت نشد." };
  }

  const parsed = contentSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false as const, error: "محتوای ارسالی معتبر نیست." };
  }

  const now = new Date();

  try {
    const page = await prisma.page.upsert({
      where: { slug },
      update: { updatedAt: now },
      create: { slug, isActive: true, createdAt: now, updatedAt: now },
    });

    for (const locale of LOCALES) {
      const content = sanitizePageHtml(parsed.data[locale]);
      await prisma.pageTranslation.upsert({
        where: { pageId_locale: { pageId: page.id, locale } },
        update: { content, updatedAt: now },
        create: { pageId: page.id, locale, content, createdAt: now, updatedAt: now },
      });
    }

    const paths = LOCALES.map((locale) => `/${locale}/${slug}`);
    revalidateFrontend(paths);
    for (const path of paths) revalidatePath(path);

    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "خطا در ذخیره محتوای صفحه." };
  }
}
