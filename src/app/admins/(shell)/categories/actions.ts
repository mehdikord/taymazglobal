"use server";

import type { Prisma } from "@/generated/prisma/client";
import { actionError, buildTranslations, revalidateFrontend, slugify } from "@/lib/admin/crud";
import { getCurrentAdmin } from "@/lib/admin/session";
import { collectDescendantIds } from "@/lib/categories/tree";
import { prisma } from "@/lib/db/prisma";
import type { LocalizedText } from "@/types";

export type CategoryFormValues = {
  slug: string;
  /** "" یعنی دسته‌ی اصلی (بدون والد) */
  parentId: string;
  gradient: string;
  accent: string;
  sortOrder: number;
  isActive: boolean;
  title: LocalizedText;
  description: LocalizedText;
};

/**
 * اعتبارسنجی والد: باید وجود داشته باشد و (در ویرایش) نباید خود دسته یا یکی از زیردسته‌هایش باشد.
 * خروجی: شناسه‌ی والد یا null برای دسته‌ی اصلی.
 */
async function resolveParent(
  parentId: string,
  selfId?: string,
): Promise<{ ok: true; parentId: bigint | null } | { ok: false; error: string }> {
  const raw = parentId?.trim();
  if (!raw) return { ok: true, parentId: null };
  if (!/^\d+$/.test(raw)) return { ok: false, error: "دسته‌ی والد نامعتبر است." };

  const parent = await prisma.productCategory.findUnique({ where: { id: BigInt(raw) }, select: { id: true } });
  if (!parent) return { ok: false, error: "دسته‌ی والد پیدا نشد." };

  if (selfId) {
    if (raw === selfId) return { ok: false, error: "یک دسته نمی‌تواند والد خودش باشد." };
    const all = await prisma.productCategory.findMany({ select: { id: true, parentId: true } });
    const descendants = collectDescendantIds(
      all.map((row) => ({ id: String(row.id), parentId: row.parentId != null ? String(row.parentId) : null })),
      selfId,
    );
    if (descendants.has(raw)) {
      return { ok: false, error: "نمی‌توان دسته را زیرمجموعه‌ی یکی از زیردسته‌های خودش کرد." };
    }
  }
  return { ok: true, parentId: parent.id };
}

export async function createCategory(values: CategoryFormValues) {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false as const, error: "ابتدا وارد شوید." };

  const slug = slugify(values.slug);
  if (!slug) return { ok: false as const, error: "اسلاگ الزامی است." };

  const parent = await resolveParent(values.parentId);
  if (!parent.ok) return { ok: false as const, error: parent.error };

  try {
    const created = await prisma.productCategory.create({
      data: {
        slug,
        parentId: parent.parentId,
        gradient: values.gradient || null,
        accent: values.accent || null,
        sortOrder: Number(values.sortOrder) || 0,
        isActive: values.isActive,
        translations: {
          create: buildTranslations({
            title: values.title,
            description: values.description,
          }) as Prisma.ProductCategoryTranslationCreateWithoutCategoryInput[],
        },
      },
    });
    revalidateFrontend(["/products"]);
    return { ok: true as const, id: String(created.id) };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateCategory(id: string, values: CategoryFormValues) {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false as const, error: "ابتدا وارد شوید." };

  const slug = slugify(values.slug);
  if (!slug) return { ok: false as const, error: "اسلاگ الزامی است." };

  const parent = await resolveParent(values.parentId, id);
  if (!parent.ok) return { ok: false as const, error: parent.error };

  const categoryId = BigInt(id);
  try {
    await prisma.$transaction(async (tx) => {
      await tx.productCategory.update({
        where: { id: categoryId },
        data: {
          slug,
          parentId: parent.parentId,
          gradient: values.gradient || null,
          accent: values.accent || null,
          sortOrder: Number(values.sortOrder) || 0,
          isActive: values.isActive,
        },
      });
      await tx.productCategoryTranslation.deleteMany({ where: { categoryId } });
      await tx.productCategoryTranslation.createMany({
        data: buildTranslations({
          title: values.title,
          description: values.description,
        }).map((row) => ({ ...row, categoryId })) as Prisma.ProductCategoryTranslationCreateManyInput[],
      });
    });
    revalidateFrontend(["/products"]);
    return { ok: true as const, id };
  } catch (error) {
    return actionError(error);
  }
}

export async function deleteCategory(id: string) {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false as const, error: "ابتدا وارد شوید." };

  const categoryId = BigInt(id);
  const [childCount, productCount] = await Promise.all([
    prisma.productCategory.count({ where: { parentId: categoryId } }),
    prisma.product.count({ where: { categoryId } }),
  ]);
  if (childCount > 0) {
    return {
      ok: false as const,
      error: `این دسته ${childCount.toLocaleString("fa-IR")} زیردسته دارد؛ ابتدا زیردسته‌ها را حذف یا به دسته‌ی دیگری منتقل کنید.`,
    };
  }
  if (productCount > 0) {
    return {
      ok: false as const,
      error: `${productCount.toLocaleString("fa-IR")} محصول به این دسته متصل است؛ ابتدا محصولات را به دسته‌ی دیگری منتقل کنید یا دسته را غیرفعال کنید.`,
    };
  }

  try {
    await prisma.productCategory.delete({ where: { id: categoryId } });
    revalidateFrontend(["/products"]);
    return { ok: true as const };
  } catch (error) {
    return actionError(error);
  }
}

export async function toggleCategoryActive(id: string, isActive: boolean) {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false as const, error: "ابتدا وارد شوید." };

  try {
    await prisma.productCategory.update({ where: { id: BigInt(id) }, data: { isActive } });
    revalidateFrontend(["/products"]);
    return { ok: true as const };
  } catch (error) {
    return actionError(error);
  }
}
