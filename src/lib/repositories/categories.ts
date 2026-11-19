import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/db/prisma";
import { collectDescendantIds, flattenTree, getAncestorChain } from "@/lib/categories/tree";
import { fromRows } from "@/lib/frontend/localize";
import type { CategoryTrailItem, LocalizedText, ProductCategory } from "@/types";

export type CategoryNode = {
  id: string;
  parentId: string | null;
  slug: string;
  isActive: boolean;
  title: LocalizedText;
  description: LocalizedText;
  gradient: string;
  accent: string;
};

/** همه‌ی دسته‌ها (فعال و غیرفعال) به ترتیب نمایش؛ در هر درخواست فقط یک بار از دیتابیس خوانده می‌شود. */
export const loadCategoryNodes = cache(async (): Promise<CategoryNode[]> => {
  const items = await prisma.productCategory.findMany({
    include: { translations: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  return items.map((item) => ({
    id: String(item.id),
    parentId: item.parentId != null ? String(item.parentId) : null,
    slug: item.slug,
    isActive: item.isActive,
    title: fromRows(item.translations, (row) => row.title),
    description: fromRows(item.translations, (row) => row.description ?? ""),
    gradient: item.gradient ?? "from-brand-navy to-brand-navy-soft",
    accent: item.accent ?? "bg-brand-navy/10 text-brand-navy",
  }));
});

/** دسته‌هایی که خودشان و همه‌ی اجدادشان فعال‌اند (غیرفعال شدن والد، کل شاخه را پنهان می‌کند). */
function visibleNodes(nodes: CategoryNode[]): CategoryNode[] {
  return flattenTree(nodes).filter((node) =>
    getAncestorChain(nodes, node.id).every((ancestor) => ancestor.isActive),
  );
}

/** مسیر دسته از ریشه تا خود دسته */
export function buildCategoryTrail(nodes: CategoryNode[], categoryId: string): CategoryTrailItem[] {
  return getAncestorChain(nodes, categoryId).map((node) => ({ slug: node.slug, title: node.title }));
}

/** اسلاگ دسته و همه‌ی زیردسته‌هایش؛ اگر دسته پیدا نشود null */
export function subtreeSlugs(nodes: CategoryNode[], slug: string): Set<string> | null {
  const root = nodes.find((node) => node.slug === slug);
  if (!root) return null;
  const ids = collectDescendantIds(nodes, root.id);
  return new Set(nodes.filter((node) => ids.has(node.id)).map((node) => node.slug));
}

/** درخت دسته‌های قابل نمایش به‌صورت لیست تخت (والد سپس فرزندان) همراه با تعداد محصولات */
export async function getProductCategories(): Promise<ProductCategory[]> {
  const [nodes, counts] = await Promise.all([
    loadCategoryNodes(),
    prisma.product.groupBy({ by: ["categoryId"], where: { isActive: true }, _count: { _all: true } }),
  ]);
  const visible = visibleNodes(nodes);
  const visibleIds = new Set(visible.map((node) => node.id));
  const direct = new Map(counts.map((row) => [String(row.categoryId), row._count._all]));

  const flat = flattenTree(visible);
  const totals = new Map(flat.map((node) => [node.id, direct.get(node.id) ?? 0]));
  for (let i = flat.length - 1; i >= 0; i--) {
    const node = flat[i];
    if (node.parentId && visibleIds.has(node.parentId)) {
      totals.set(node.parentId, (totals.get(node.parentId) ?? 0) + (totals.get(node.id) ?? 0));
    }
  }
  const slugById = new Map(nodes.map((node) => [node.id, node.slug]));

  return flat.map((node) => ({
    slug: node.slug,
    title: node.title,
    description: node.description,
    gradient: node.gradient,
    accent: node.accent,
    parentSlug: node.parentId ? (slugById.get(node.parentId) ?? null) : null,
    depth: node.depth,
    childCount: node.childCount,
    productCount: totals.get(node.id) ?? 0,
  }));
}
