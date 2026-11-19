"use client";

import { ChevronDown, LayoutGrid } from "lucide-react";
import { useMemo, useState } from "react";

import { CategoryIcon } from "@/components/products/product-showcase";
import type { AppLocale } from "@/i18n/routing";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types";

type CategoryTreeFilterProps = {
  categories: ProductCategory[];
  locale: AppLocale;
  selected?: string;
  allLabel: string;
  totalCount: number;
  expandLabel: string;
  collapseLabel: string;
  onSelect: (slug: string | undefined) => void;
};

/** مسیر اسلاگ‌ها از ریشه تا دسته‌ی انتخاب‌شده */
function trailOf(categories: ProductCategory[], slug: string | undefined): string[] {
  if (!slug) return [];
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  const trail: string[] = [];
  const seen = new Set<string>();
  let current = bySlug.get(slug);
  while (current && !seen.has(current.slug)) {
    seen.add(current.slug);
    trail.unshift(current.slug);
    current = current.parentSlug ? bySlug.get(current.parentSlug) : undefined;
  }
  return trail;
}

export function CategoryTreeFilter({
  categories,
  locale,
  selected,
  allLabel,
  totalCount,
  expandLabel,
  collapseLabel,
  onSelect,
}: CategoryTreeFilterProps) {
  const trail = useMemo(() => trailOf(categories, selected), [categories, selected]);
  // شاخه‌های مسیر دسته‌ی انتخابی از ابتدا باز هستند
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(trail));

  const children = useMemo(() => {
    const known = new Set(categories.map((category) => category.slug));
    const map = new Map<string | null, ProductCategory[]>();
    for (const category of categories) {
      const key = category.parentSlug && known.has(category.parentSlug) ? category.parentSlug : null;
      const list = map.get(key);
      if (list) list.push(category);
      else map.set(key, [category]);
    }
    return map;
  }, [categories]);

  function toggle(slug: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  const renderLevel = (parent: string | null, depth: number) => {
    const items = children.get(parent) ?? [];
    if (items.length === 0) return null;
    return (
      <ul
        className={cn("flex flex-col gap-1", depth > 0 && "mt-1 ms-[1.15rem] border-s border-slate-200 ps-2.5")}
      >
        {items.map((category) => {
          const hasChildren = (children.get(category.slug)?.length ?? 0) > 0;
          const isOpen = expanded.has(category.slug);
          const isActive = selected === category.slug;
          const inTrail = !isActive && trail.includes(category.slug);
          const title = getLocalizedText(category.title, locale);
          return (
            <li key={category.slug}>
              <div
                className={cn(
                  "group/ct flex min-h-10 items-center rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-brand-navy text-white shadow-[0_8px_20px_-12px_rgba(18,57,119,0.75)]"
                    : inTrail
                      ? "bg-brand-navy-soft text-brand-navy"
                      : "text-slate-600 hover:bg-slate-50 hover:text-brand-navy",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect(isActive ? undefined : category.slug)}
                  aria-pressed={isActive}
                  className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 px-3 text-start text-xs font-bold"
                >
                  {depth === 0 ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                        isActive ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500 group-hover/ct:bg-white group-hover/ct:text-brand-navy",
                        inTrail && "bg-white text-brand-navy",
                      )}
                    >
                      <CategoryIcon slug={category.slug} className="size-3.5" />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        isActive ? "bg-white" : inTrail ? "bg-brand-navy" : "bg-slate-300",
                      )}
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate">{title}</span>
                  {category.productCount != null && (
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-1.5 py-0.5 text-[0.65rem] font-black tabular-nums",
                        isActive ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500",
                      )}
                    >
                      {category.productCount.toLocaleString(locale === "fa" ? "fa-IR" : locale)}
                    </span>
                  )}
                </button>
                {hasChildren && (
                  <button
                    type="button"
                    onClick={() => toggle(category.slug)}
                    aria-expanded={isOpen}
                    aria-label={`${isOpen ? collapseLabel : expandLabel}: ${title}`}
                    className={cn(
                      "me-1 flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      isActive ? "text-white/80 hover:bg-white/10" : "text-slate-400 hover:bg-white hover:text-brand-navy",
                    )}
                  >
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("size-4 transition-transform duration-200", !isOpen && "ltr:-rotate-90 rtl:rotate-90")}
                    />
                  </button>
                )}
              </div>
              {hasChildren && isOpen && renderLevel(category.slug, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => onSelect(undefined)}
        aria-pressed={!selected}
        className={cn(
          "flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-start text-xs font-bold transition-all duration-200",
          !selected
            ? "bg-brand-navy text-white shadow-[0_8px_20px_-12px_rgba(18,57,119,0.75)]"
            : "text-slate-600 hover:bg-slate-50 hover:text-brand-navy",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-lg",
            !selected ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500",
          )}
        >
          <LayoutGrid className="size-3.5" />
        </span>
        <span className="flex-1">{allLabel}</span>
        <span
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[0.65rem] font-black tabular-nums",
            !selected ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500",
          )}
        >
          {totalCount.toLocaleString(locale === "fa" ? "fa-IR" : locale)}
        </span>
      </button>
      {renderLevel(null, 0)}
    </div>
  );
}
