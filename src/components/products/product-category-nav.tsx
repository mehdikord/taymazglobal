import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CategoryIcon } from "@/components/products/product-showcase";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import { cn } from "@/lib/utils";
import type { ProductCategory, ProductFilters } from "@/types";

type ProductCategoryNavProps = {
  locale: AppLocale;
  categories: ProductCategory[];
  filters: ProductFilters;
  resultCount: number;
};

function hrefFor(filters: ProductFilters, category?: string): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (category) params.set("category", category);
  if (filters.type) params.set("type", filters.type);
  if (filters.price) params.set("price", filters.price);
  const search = params.toString();
  return search ? `/products?${search}` : "/products";
}

/**
 * سربرگ لیست محصولات: بدون دسته، دسته‌های اصلی را برای مرور نشان می‌دهد؛
 * با انتخاب دسته، مسیر (breadcrumb) دسته، توضیح آن و زیردسته‌ها (یا دسته‌های هم‌سطح) را نشان می‌دهد.
 */
export async function ProductCategoryNav({ locale, categories, filters, resultCount }: ProductCategoryNavProps) {
  const t = await getTranslations({ locale, namespace: "Products" });
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  const selected = filters.category ? bySlug.get(filters.category) : undefined;
  const Separator = locale === "fa" ? ChevronLeft : ChevronRight;
  const numberLocale = locale === "fa" ? "fa-IR" : locale;

  const trail: ProductCategory[] = [];
  for (let node = selected; node && !trail.includes(node); node = node.parentSlug ? bySlug.get(node.parentSlug) : undefined) {
    trail.unshift(node);
  }
  const root = trail[0];

  const children = selected ? categories.filter((category) => category.parentSlug === selected.slug) : [];
  const siblings =
    selected && children.length === 0
      ? categories.filter((category) => (category.parentSlug ?? null) === (selected.parentSlug ?? null))
      : [];
  const chips = selected
    ? children.length > 0
      ? children
      : siblings.length > 1
        ? siblings
        : []
    : categories.filter((category) => !category.parentSlug);
  const chipsTitle = !selected
    ? t("browseCategories")
    : children.length > 0
      ? t("subcategoriesTitle")
      : t("siblingCategoriesTitle");

  const countBadge = (
    <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-brand-navy-soft px-3 py-2 text-xs font-bold text-brand-navy">
      <span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-white px-1 font-black shadow-sm">
        {resultCount.toLocaleString(numberLocale)}
      </span>
      {t("resultsCount")}
    </div>
  );

  return (
    <div className="mb-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_30px_-28px_rgba(15,23,42,0.4)]">
      <div className="px-4 py-4 sm:px-5">
        {selected ? (
          <>
            <nav aria-label={t("breadcrumbLabel")}>
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-400">
                <li className="flex items-center gap-1.5">
                  <Link href={hrefFor(filters)} className="transition-colors hover:text-brand-navy">
                    {t("allProducts")}
                  </Link>
                </li>
                {trail.map((node) => (
                  <li key={node.slug} className="flex items-center gap-1.5">
                    <Separator aria-hidden="true" className="size-3" />
                    {node.slug === selected.slug ? (
                      <span aria-current="page" className="text-brand-navy">
                        {getLocalizedText(node.title, locale)}
                      </span>
                    ) : (
                      <Link href={hrefFor(filters, node.slug)} className="transition-colors hover:text-brand-navy">
                        {getLocalizedText(node.title, locale)}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-white shadow-[0_10px_22px_-14px_rgba(18,57,119,0.9)]">
                  <CategoryIcon slug={root?.slug ?? selected.slug} aria-hidden="true" className="size-5" strokeWidth={1.7} />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-extrabold text-slate-900">
                    {getLocalizedText(selected.title, locale)}
                  </h2>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">
                    {getLocalizedText(selected.description, locale) || t("browseDescription")}
                  </p>
                </div>
              </div>
              {countBadge}
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">{t("browseTitle")}</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">{t("browseDescription")}</p>
            </div>
            {countBadge}
          </div>
        )}
      </div>

      {chips.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3.5 sm:px-5">
          <p className="mb-2.5 text-[0.7rem] font-extrabold text-slate-400">{chipsTitle}</p>
          <div className="flex flex-wrap gap-2">
            {selected && children.length > 0 && (
              <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-brand-navy bg-brand-navy px-3.5 text-xs font-bold text-white">
                <LayoutGrid aria-hidden="true" className="size-3.5" />
                {t("allInCategory", { category: getLocalizedText(selected.title, locale) })}
              </span>
            )}
            {chips.map((category) => {
              const isCurrent = category.slug === selected?.slug;
              const hasChildren = (category.childCount ?? 0) > 0;
              return (
                <Link
                  key={category.slug}
                  href={hrefFor(filters, category.slug)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition-all duration-200",
                    isCurrent
                      ? "border-brand-navy bg-brand-navy text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:-translate-y-px hover:border-brand-navy/25 hover:text-brand-navy hover:shadow-[0_8px_18px_-14px_rgba(18,57,119,0.7)]",
                  )}
                >
                  {!category.parentSlug && <CategoryIcon slug={category.slug} aria-hidden="true" className="size-3.5" />}
                  {getLocalizedText(category.title, locale)}
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[0.62rem] font-black tabular-nums",
                      isCurrent ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500",
                    )}
                  >
                    {(category.productCount ?? 0).toLocaleString(numberLocale)}
                  </span>
                  {hasChildren && !isCurrent && (
                    <Separator aria-hidden="true" className="-ms-1 size-3 text-slate-400" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
