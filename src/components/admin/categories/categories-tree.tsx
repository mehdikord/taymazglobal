"use client";

import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  CornerDownLeft,
  FolderTree,
  Layers,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { deleteCategory, toggleCategoryActive } from "@/app/admins/(shell)/categories/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { categorySwatch } from "@/lib/categories/style";
import type { CategoryAdminRow } from "@/lib/repositories/categories.admin";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "active" | "inactive";

const fa = (value: number) => value.toLocaleString("fa-IR");

export function CategoriesTree({ rows }: Readonly<{ rows: CategoryAdminRow[] }>) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [deleteRow, setDeleteRow] = useState<CategoryAdminRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const byId = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  const filtering = query.trim() !== "" || status !== "all";

  const { visible, matched } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!filtering) {
      // نمایش درختی با رعایت باز/بسته بودن شاخه‌ها
      const out: CategoryAdminRow[] = [];
      let hideDeeperThan = Infinity;
      for (const row of rows) {
        if (row.depth > hideDeeperThan) continue;
        hideDeeperThan = Infinity;
        out.push(row);
        if (row.childCount > 0 && collapsed.has(row.id)) hideDeeperThan = row.depth;
      }
      return { visible: out, matched: new Set<string>() };
    }

    // در حالت جست‌وجو: موارد منطبق + اجدادشان (برای حفظ زمینه)
    const hits = new Set<string>();
    const keep = new Set<string>();
    for (const row of rows) {
      const textOk = !q || row.titleFa.toLowerCase().includes(q) || row.slug.toLowerCase().includes(q);
      const statusOk = status === "all" || (status === "active" ? row.isActive : !row.isActive);
      if (!textOk || !statusOk) continue;
      hits.add(row.id);
      let current: CategoryAdminRow | undefined = row;
      while (current && !keep.has(current.id)) {
        keep.add(current.id);
        current = current.parentId ? byId.get(current.parentId) : undefined;
      }
    }
    return { visible: rows.filter((row) => keep.has(row.id)), matched: hits };
  }, [rows, byId, collapsed, filtering, query, status]);

  const stats = useMemo(() => {
    const roots = rows.filter((row) => row.depth === 0).length;
    const maxDepth = rows.reduce((max, row) => Math.max(max, row.depth), 0);
    return { total: rows.length, roots, subs: rows.length - roots, levels: rows.length ? maxDepth + 1 : 0 };
  }, [rows]);

  const parentIds = useMemo(() => rows.filter((row) => row.childCount > 0).map((row) => row.id), [rows]);

  function toggleBranch(id: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleToggle(row: CategoryAdminRow) {
    setBusyId(row.id);
    const result = await toggleCategoryActive(row.id, !row.isActive);
    setBusyId(null);
    if (result.ok) {
      toast.success(row.isActive ? "دسته غیرفعال شد" : "دسته فعال شد");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  async function handleDelete() {
    if (!deleteRow) return;
    const result = await deleteCategory(deleteRow.id);
    setDeleteRow(null);
    if (result.ok) {
      toast.success("دسته حذف شد");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  const deleteBlocked = deleteRow ? deleteRow.childCount > 0 || deleteRow.productCount > 0 : false;

  return (
    <>
      <div data-tour="list-stats" className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TreeStat icon={Layers} label="کل دسته‌ها" value={fa(stats.total)} />
        <TreeStat icon={FolderTree} label="دسته‌های اصلی" value={fa(stats.roots)} />
        <TreeStat icon={CornerDownLeft} label="زیردسته‌ها" value={fa(stats.subs)} />
        <TreeStat icon={ChevronsUpDown} label="عمق درخت" value={`${fa(stats.levels)} سطح`} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div
          data-tour="list-filters"
          className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div data-tour="list-search" className="relative w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جست‌وجوی عنوان یا اسلاگ…"
                aria-label="جست‌وجوی دسته"
                className="h-11 rounded-xl ps-10 pe-10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="پاک کردن جست‌وجو"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-600"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
            <Select
              aria-label="وضعیت"
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              className="w-auto min-w-36"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </Select>
          </div>
          <div data-tour="list-toolbar" className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              disabled={filtering || parentIds.length === 0}
              onClick={() => setCollapsed(new Set())}
            >
              <ChevronsUpDown className="size-4" aria-hidden="true" />
              باز کردن همه
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={filtering || parentIds.length === 0}
              onClick={() => setCollapsed(new Set(parentIds))}
            >
              <ChevronsDownUp className="size-4" aria-hidden="true" />
              بستن همه
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto" data-tour="list-table">
          <table className="w-full min-w-[760px] border-collapse text-start">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th scope="col" className="px-4 py-3 text-start text-xs font-extrabold text-slate-500">
                  دسته‌بندی
                </th>
                <th scope="col" className="w-36 px-4 py-3 text-start text-xs font-extrabold text-slate-500">
                  محصولات
                </th>
                <th scope="col" className="w-20 px-4 py-3 text-start text-xs font-extrabold text-slate-500">
                  ترتیب
                </th>
                <th scope="col" className="w-28 px-4 py-3 text-start text-xs font-extrabold text-slate-500">
                  وضعیت
                </th>
                <th scope="col" className="w-64 px-4 py-3 text-start text-xs font-extrabold text-slate-500">
                  اکشن‌ها
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    {rows.length === 0 ? (
                      <EmptyState
                        title="هنوز دسته‌ای ثبت نشده"
                        description="اولین دسته‌ی اصلی را بسازید؛ سپس می‌توانید زیردسته‌های آن را اضافه کنید."
                      />
                    ) : (
                      <EmptyState
                        title="موردی یافت نشد"
                        description="عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید."
                      />
                    )}
                  </td>
                </tr>
              ) : (
                visible.map((row, rowIndex) => {
                  const isCollapsed = !filtering && collapsed.has(row.id);
                  const dimmed = filtering && !matched.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      data-tour={rowIndex === 0 ? "table-row-first" : undefined}
                      className={cn(
                        "transition-colors hover:bg-slate-50/60",
                        row.depth === 0 && "bg-slate-50/30",
                        dimmed && "opacity-55",
                      )}
                    >
                      <td
                        data-tour={rowIndex === 0 ? "categories-row-title" : undefined}
                        className="px-4 py-3"
                      >
                        <div className="flex items-center" style={{ paddingInlineStart: `${row.depth * 1.75}rem` }}>
                          {row.depth > 0 ? (
                            <span
                              aria-hidden="true"
                              className="-ms-3.5 me-2 h-5 w-3 shrink-0 -translate-y-2 rounded-es-md border-b border-s border-slate-300"
                            />
                          ) : null}
                          {row.childCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => toggleBranch(row.id)}
                              disabled={filtering}
                              aria-expanded={!isCollapsed}
                              aria-label={isCollapsed ? "نمایش زیردسته‌ها" : "پنهان کردن زیردسته‌ها"}
                              className="me-1.5 flex size-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-brand-navy disabled:opacity-40"
                            >
                              <ChevronDown
                                aria-hidden="true"
                                className={cn("size-4 transition-transform", isCollapsed && "ltr:-rotate-90 rtl:rotate-90")}
                              />
                            </button>
                          ) : (
                            <span aria-hidden="true" className="me-1.5 size-7 shrink-0" />
                          )}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "me-3 inline-block shrink-0 rounded-lg",
                              row.depth === 0 ? "size-9" : "size-7",
                              categorySwatch(row.gradient).className,
                            )}
                            style={categorySwatch(row.gradient).style}
                          />
                          <div className="flex min-w-0 flex-col">
                            <span className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/admins/categories/${row.id}/edit`}
                                className={cn(
                                  "truncate text-slate-800 transition-colors hover:text-brand-navy",
                                  row.depth === 0 ? "font-extrabold" : "font-bold",
                                )}
                              >
                                {row.titleFa || "—"}
                              </Link>
                              {row.childCount > 0 ? (
                                <span className="rounded-md bg-brand-navy/8 px-1.5 py-0.5 text-[0.68rem] font-bold text-brand-navy">
                                  {fa(row.childCount)} زیردسته
                                </span>
                              ) : null}
                            </span>
                            <span className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                              <span className="font-mono" dir="ltr">
                                {row.slug}
                              </span>
                              {filtering && row.path.length > 0 ? (
                                <span className="truncate">در: {row.path.join(" › ")}</span>
                              ) : null}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td
                        data-tour={rowIndex === 0 ? "categories-row-products" : undefined}
                        className="px-4 py-3 text-sm"
                      >
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 tabular-nums">
                          <Package aria-hidden="true" className="size-3.5 text-slate-400" />
                          {fa(row.productCount)}
                        </span>
                        {row.totalProductCount !== row.productCount ? (
                          <span className="block text-[0.7rem] text-slate-400">
                            با زیردسته‌ها: {fa(row.totalProductCount)}
                          </span>
                        ) : null}
                      </td>
                      <td
                        data-tour={rowIndex === 0 ? "categories-row-sort" : undefined}
                        className="px-4 py-3 text-sm tabular-nums text-slate-600"
                      >
                        {fa(row.sortOrder)}
                      </td>
                      <td
                        data-tour={rowIndex === 0 ? "categories-row-status" : undefined}
                        className="px-4 py-3 text-sm"
                      >
                        <StatusBadge status={row.isActive ? "active" : "inactive"} label={row.isActive ? "فعال" : "غیرفعال"} />
                      </td>
                      <td
                        data-tour={rowIndex === 0 ? "categories-row-actions" : undefined}
                        className="px-4 py-3"
                      >
                        <div className="flex items-center gap-1">
                          <Link href={`/admins/categories/new?parent=${row.id}`}>
                            <Button variant="ghost" size="sm" className="text-brand-navy" title="افزودن زیردسته">
                              <Plus className="size-4" aria-hidden="true" />
                              زیردسته
                            </Button>
                          </Link>
                          <Link href={`/admins/categories/${row.id}/edit`}>
                            <Button variant="ghost" size="sm" title="ویرایش">
                              <Pencil className="size-3.5" aria-hidden="true" />
                              ویرایش
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggle(row)}
                            disabled={busyId === row.id}
                          >
                            {row.isActive ? "غیرفعال" : "فعال"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => setDeleteRow(row)}
                            aria-label={`حذف ${row.titleFa}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div
          data-tour="list-pagination"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs font-medium text-slate-500"
        >
          <span>
            {filtering
              ? `${fa(matched.size)} مورد منطبق از ${fa(rows.length)} دسته`
              : `${fa(rows.length)} دسته در ${fa(stats.roots)} شاخه‌ی اصلی`}
          </span>
          <span className="text-slate-400">غیرفعال کردن یک دسته، زیردسته‌های آن را هم در سایت پنهان می‌کند.</span>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteRow}
        onOpenChange={(open) => {
          if (!open) setDeleteRow(null);
        }}
        title={`حذف دسته «${deleteRow?.titleFa ?? ""}»`}
        description={
          deleteBlocked
            ? `این دسته ${deleteRow?.childCount ? `${fa(deleteRow.childCount)} زیردسته` : ""}${
                deleteRow?.childCount && deleteRow?.productCount ? " و " : ""
              }${deleteRow?.productCount ? `${fa(deleteRow.productCount)} محصول` : ""} دارد و تا خالی نشود قابل حذف نیست. می‌توانید آن را غیرفعال کنید.`
            : "این دسته برای همیشه حذف می‌شود."
        }
        confirmLabel="حذف دسته"
        onConfirm={handleDelete}
      />
    </>
  );
}

function TreeStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-navy/8 text-brand-navy">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="text-base font-extrabold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
