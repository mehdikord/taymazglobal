"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatNumberFa } from "@/components/admin/media/helpers";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { MEDIA_PAGE_SIZES, type MediaPageSize } from "@/lib/media/constants";
import { cn } from "@/lib/utils";

type MediaPaginationProps = {
  page: number;
  pageSize: MediaPageSize;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: MediaPageSize) => void;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
};

type PageItem = number | "start-ellipsis" | "end-ellipsis";

function buildPageItems(current: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  let start = Math.max(2, current - 1);
  let end = Math.min(totalPages - 1, current + 1);

  if (current <= 3) {
    start = 2;
    end = Math.min(totalPages - 1, 4);
  } else if (current >= totalPages - 2) {
    start = Math.max(2, totalPages - 3);
    end = totalPages - 1;
  }

  const items: PageItem[] = [1];
  if (start > 2) items.push("start-ellipsis");
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < totalPages - 1) items.push("end-ellipsis");
  items.push(totalPages);
  return items;
}

export function MediaPagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  disabled = false,
  compact = false,
  className,
}: MediaPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : Math.min(total, (safePage - 1) * pageSize + 1);
  const to = Math.min(total, safePage * pageSize);
  const pageItems = buildPageItems(safePage, totalPages);

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        compact
          ? "px-5 py-2.5"
          : "rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span>
          نمایش{" "}
          <strong className="font-extrabold tabular-nums text-slate-700">{formatNumberFa(from)}</strong> تا{" "}
          <strong className="font-extrabold tabular-nums text-slate-700">{formatNumberFa(to)}</strong> از{" "}
          <strong className="font-extrabold tabular-nums text-slate-700">{formatNumberFa(total)}</strong> فایل
        </span>
        <label className="inline-flex items-center gap-1.5 font-medium">
          تعداد در صفحه:
          <Select
            aria-label="تعداد فایل در هر صفحه"
            value={String(pageSize)}
            disabled={disabled}
            onChange={(event) => {
              const next = Number.parseInt(event.target.value, 10);
              if ((MEDIA_PAGE_SIZES as readonly number[]).includes(next)) {
                onPageSizeChange(next as MediaPageSize);
              }
            }}
            className="min-h-9 h-9 w-20 rounded-lg ps-2.5 pe-9 py-0 text-xs font-bold"
          >
            {MEDIA_PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {formatNumberFa(size)}
              </option>
            ))}
          </Select>
        </label>
      </div>

      {totalPages > 1 ? (
        <nav aria-label="صفحه‌بندی رسانه‌ها" className="flex items-center justify-between gap-1 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-9 h-9 px-2.5"
            disabled={disabled || safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="صفحه قبلی"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">قبلی</span>
          </Button>

          <div className="hidden items-center gap-1 sm:flex">
            {pageItems.map((item) =>
              typeof item === "number" ? (
                <Button
                  key={item}
                  type="button"
                  variant={item === safePage ? "secondary" : "ghost"}
                  size="sm"
                  disabled={disabled}
                  aria-current={item === safePage ? "page" : undefined}
                  aria-label={`صفحه ${formatNumberFa(item)}`}
                  onClick={() => {
                    if (item !== safePage) onPageChange(item);
                  }}
                  className={cn(
                    "min-h-9 h-9 min-w-9 px-2 text-xs font-bold tabular-nums",
                    item === safePage
                      ? "bg-brand-navy text-white shadow-sm hover:bg-brand-navy-dark"
                      : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  {formatNumberFa(item)}
                </Button>
              ) : (
                <span
                  key={item}
                  aria-hidden="true"
                  className="grid size-8 place-items-center text-xs font-bold text-slate-400"
                >
                  …
                </span>
              ),
            )}
          </div>

          <span className="px-2 text-xs font-bold tabular-nums text-slate-600 sm:hidden">
            {formatNumberFa(safePage)} / {formatNumberFa(totalPages)}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-9 h-9 px-2.5"
            disabled={disabled || safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="صفحه بعدی"
          >
            <span className="hidden sm:inline">بعدی</span>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
