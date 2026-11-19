import "server-only";

import { prisma } from "@/lib/db/prisma";
import type { Locale } from "@/lib/admin/helpers";
import { flattenTree, getAncestorChain, indentLabel } from "@/lib/categories/tree";

export type CategoryAdminRow = {
  id: string;
  parentId: string | null;
  slug: string;
  isActive: boolean;
  sortOrder: number;
  titleFa: string;
  gradient: string | null;
  accent: string | null;
  depth: number;
  childCount: number;
  /** عنوان فارسی اجداد (بدون خود دسته) */
  path: string[];
  /** محصولات مستقیم این دسته */
  productCount: number;
  /** محصولات این دسته و همه‌ی زیردسته‌ها */
  totalProductCount: number;
};

export type CategoryAdminDetail = {
  id: string;
  parentId: string | null;
  slug: string;
  gradient: string | null;
  accent: string | null;
  isActive: boolean;
  sortOrder: number;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
};

export type CategoryOption = {
  value: string;
  label: string;
  /** عنوان بدون تورفتگی */
  title: string;
  depth: number;
  parentId: string | null;
  isActive: boolean;
  /** مسیر کامل، مثل «مصالح ساختمانی › سیمان» */
  pathLabel: string;
};

type CategoryBase = {
  id: string;
  parentId: string | null;
  slug: string;
  isActive: boolean;
  sortOrder: number;
  titleFa: string;
  gradient: string | null;
  accent: string | null;
  productCount: number;
};

async function loadAllCategories(): Promise<CategoryBase[]> {
  const [items, counts] = await Promise.all([
    prisma.productCategory.findMany({
      include: { translations: { where: { locale: "fa" } } },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.product.groupBy({ by: ["categoryId"], _count: { _all: true } }),
  ]);
  const countMap = new Map(counts.map((row) => [String(row.categoryId), row._count._all]));

  return items.map((item) => ({
    id: String(item.id),
    parentId: item.parentId != null ? String(item.parentId) : null,
    slug: item.slug,
    isActive: item.isActive,
    sortOrder: item.sortOrder,
    titleFa: item.translations[0]?.title ?? "",
    gradient: item.gradient,
    accent: item.accent,
    productCount: countMap.get(String(item.id)) ?? 0,
  }));
}

/** همه‌ی دسته‌ها به ترتیب درختی (والد، سپس زیردسته‌ها) */
export async function listCategoryTreeAdmin(): Promise<CategoryAdminRow[]> {
  const items = await loadAllCategories();
  const flat = flattenTree(items);

  // جمع محصولات زیردرخت: از انتهای لیست DFS به ابتدا، هر گره به والدش اضافه می‌شود
  const totals = new Map(flat.map((item) => [item.id, item.productCount]));
  for (let i = flat.length - 1; i >= 0; i--) {
    const item = flat[i];
    if (item.parentId && totals.has(item.parentId)) {
      totals.set(item.parentId, (totals.get(item.parentId) ?? 0) + (totals.get(item.id) ?? 0));
    }
  }

  return flat.map((item) => ({
    ...item,
    path: getAncestorChain(items, item.id)
      .slice(0, -1)
      .map((ancestor) => ancestor.titleFa || ancestor.slug),
    totalProductCount: totals.get(item.id) ?? 0,
  }));
}

export async function getCategoryAdmin(id: string): Promise<CategoryAdminDetail | null> {
  const item = await prisma.productCategory.findUnique({
    where: { id: BigInt(id) },
    include: { translations: true },
  });
  if (!item) return null;

  const empty = (): Record<Locale, string> => ({ fa: "", en: "", tr: "", ru: "" });
  const detail: CategoryAdminDetail = {
    id: String(item.id),
    parentId: item.parentId != null ? String(item.parentId) : null,
    slug: item.slug,
    gradient: item.gradient,
    accent: item.accent,
    isActive: item.isActive,
    sortOrder: item.sortOrder,
    title: empty(),
    description: empty(),
  };
  for (const t of item.translations) {
    detail.title[t.locale] = t.title ?? "";
    detail.description[t.locale] = t.description ?? "";
  }
  return detail;
}

/** گزینه‌های درختی برای select ها (فرم محصول، فیلتر محصولات، انتخاب والد) */
export async function listCategoryOptions(): Promise<CategoryOption[]> {
  const items = await loadAllCategories();
  return flattenTree(items).map((item) => {
    const title = item.titleFa || item.slug;
    const pathLabel = getAncestorChain(items, item.id)
      .map((node) => node.titleFa || node.slug)
      .join(" › ");
    return {
      value: item.id,
      title,
      depth: item.depth,
      parentId: item.parentId,
      isActive: item.isActive,
      pathLabel,
      label: indentLabel(item.isActive ? title : `${title} (غیرفعال)`, item.depth),
    };
  });
}
