"use client";

import {
  CloudUpload,
  FolderInput,
  FolderOpen,
  FolderPlus,
  HardDrive,
  Library,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import {
  buildMediaQuery,
  fetchMediaLibrary,
  formatBytes,
  formatNumberFa,
  MEDIA_TYPE_OPTIONS,
  type MediaCountsClient,
  type MediaFolderClient,
  type MediaItemClient,
  type MediaPageSize,
  type MediaStatsClient,
} from "@/components/admin/media/helpers";
import { MediaDetailDialog } from "@/components/admin/media/media-detail-dialog";
import { MediaPagination } from "@/components/admin/media/media-pagination";
import { MediaTile } from "@/components/admin/media/media-tile";
import { MediaUploadDrawer } from "@/components/admin/media/upload-drawer";
import { useMediaUploadQueue } from "@/components/admin/media/media-upload-queue";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEFAULT_MEDIA_PAGE_SIZE, type MediaTypeValue } from "@/lib/media/constants";
import { cn } from "@/lib/utils";

type MediaLibraryProps = {
  initialItems: MediaItemClient[];
  initialFolders: MediaFolderClient[];
  initialTotal: number;
  initialPage?: number;
  initialPageSize?: MediaPageSize;
  initialCounts: MediaCountsClient;
  initialStats: MediaStatsClient;
};

type Filters = {
  q: string;
  type: "" | MediaTypeValue;
  folderId: string;
};

const INITIAL_FILTERS: Filters = { q: "", type: "", folderId: "" };

export function MediaLibrary({
  initialItems,
  initialFolders,
  initialTotal,
  initialPage = 1,
  initialPageSize = DEFAULT_MEDIA_PAGE_SIZE,
  initialCounts,
  initialStats,
}: MediaLibraryProps) {
  const [items, setItems] = useState<MediaItemClient[]>(initialItems);
  const [folders, setFolders] = useState<MediaFolderClient[]>(initialFolders);
  const [total, setTotal] = useState(initialTotal);
  const [counts, setCounts] = useState(initialCounts);
  const [stats, setStats] = useState(initialStats);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState<MediaPageSize>(initialPageSize);
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaItemClient | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [folderDialog, setFolderDialog] = useState<{ open: boolean; id?: string; name: string }>({
    open: false,
    name: "",
  });
  const [folderSaving, setFolderSaving] = useState(false);
  const [deleteFolder, setDeleteFolder] = useState<MediaFolderClient | null>(null);
  const [deleteItem, setDeleteItem] = useState<MediaItemClient | null>(null);
  const [deleteItemUsage, setDeleteItemUsage] = useState<{ usage: number; usedIn: string[] } | null>(null);

  const requestIdRef = useRef(0);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragDepthRef = useRef(0);
  const stateRef = useRef({ filters, page, pageSize });

  useEffect(() => {
    stateRef.current = { filters, page, pageSize };
  }, [filters, page, pageSize]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, []);

  const loadMedia = useCallback(
    async (
      params: { filters: Filters; page: number; pageSize: MediaPageSize },
      options: { silent?: boolean; background?: boolean } = {},
    ) => {
      const requestId = ++requestIdRef.current;
      if (!options.silent) setLoading(true);
      else if (!options.background) setRefreshing(true);

      try {
        const query = buildMediaQuery({
          q: params.filters.q || undefined,
          type: params.filters.type || undefined,
          folderId: params.filters.folderId || undefined,
          page: params.page,
          pageSize: params.pageSize,
        });
        const result = await fetchMediaLibrary(query);
        if (requestId !== requestIdRef.current) return;
        if (!result.ok || !result.data) {
          toast.error(result.error?.message ?? "خطا در دریافت رسانه");
          return;
        }
        const data = result.data;
        setItems(data.items);
        setTotal(data.total);
        setPage(data.page);
        setPageSize(data.pageSize);
        setFolders(data.folders);
        setCounts(data.counts);
        setStats(data.stats);
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [],
  );

  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => {
      const current = stateRef.current;
      void loadMedia(
        { filters: current.filters, page: current.page, pageSize: current.pageSize },
        { silent: true, background: true },
      );
    }, 300);
  }, [loadMedia]);

  const uploadQueue = useMediaUploadQueue({
    onUploaded: scheduleRefresh,
    onOptimized: scheduleRefresh,
  });

  const hasProcessingItems = items.some(
    (item) => item.optimizationStatus === "pending" || item.optimizationStatus === "processing",
  );

  // اگر در صفحه فعلی آیتمی در حال بهینه‌سازی باشد، فهرست به‌طور خودکار به‌روزرسانی می‌شود.
  useEffect(() => {
    if (!hasProcessingItems) return;
    const interval = setInterval(() => {
      const current = stateRef.current;
      void loadMedia(
        { filters: current.filters, page: current.page, pageSize: current.pageSize },
        { silent: true, background: true },
      );
    }, 1600);
    return () => clearInterval(interval);
  }, [hasProcessingItems, loadMedia]);

  function changeFilter(patch: Partial<Filters>) {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    const nextFilters = { ...filters, ...patch };
    setFilters(nextFilters);
    void loadMedia({ filters: nextFilters, page: 1, pageSize });
  }

  function handleSearchChange(value: string) {
    setFilters((prev) => ({ ...prev, q: value }));
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      const current = stateRef.current;
      void loadMedia({
        filters: { ...current.filters, q: value },
        page: 1,
        pageSize: current.pageSize,
      });
    }, 320);
  }

  function clearFilters() {
    changeFilter({ q: "", type: "", folderId: "" });
  }

  function handlePageChange(nextPage: number) {
    if (nextPage === page) return;
    void loadMedia({ filters, page: nextPage, pageSize });
  }

  function handlePageSizeChange(nextPageSize: MediaPageSize) {
    if (nextPageSize === pageSize) return;
    void loadMedia({ filters, page: 1, pageSize: nextPageSize });
  }

  async function handleImport() {
    setImporting(true);
    try {
      const response = await fetch("/admins/api/media/import", { method: "POST" });
      const result = (await response.json()) as {
        ok: boolean;
        data?: { imported: number; skipped: number; existing: number };
        error?: { message?: string };
      };
      if (!response.ok || !result.ok) {
        toast.error(result.error?.message ?? "همگام‌سازی ناموفق بود.");
        return;
      }
      toast.success(
        `${formatNumberFa(result.data?.imported ?? 0)} فایل جدید وارد کتابخانه شد. ${formatNumberFa(
          result.data?.existing ?? 0,
        )} فایل از قبل موجود بود.`,
      );
      const current = stateRef.current;
      await loadMedia(
        {
          filters: current.filters,
          page: (result.data?.imported ?? 0) > 0 ? 1 : current.page,
          pageSize: current.pageSize,
        },
        { silent: true },
      );
    } catch {
      toast.error("خطا در همگام‌سازی فایل‌ها");
    } finally {
      setImporting(false);
    }
  }

  async function submitFolder() {
    const name = folderDialog.name.trim();
    if (!name || folderSaving) return;
    const isEdit = Boolean(folderDialog.id);
    setFolderSaving(true);
    try {
      const response = await fetch(
        isEdit ? `/admins/api/media/folders/${folderDialog.id}` : "/admins/api/media/folders",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        },
      );
      const result = (await response.json()) as { ok: boolean; error?: { message?: string } };
      if (!response.ok || !result.ok) {
        toast.error(result.error?.message ?? "عملیات پوشه ناموفق بود.");
        return;
      }
      toast.success(isEdit ? "پوشه به‌روزرسانی شد" : "پوشه ایجاد شد");
      setFolderDialog({ open: false, name: "" });
      const current = stateRef.current;
      await loadMedia(
        { filters: current.filters, page: current.page, pageSize: current.pageSize },
        { silent: true, background: true },
      );
    } catch {
      toast.error("خطا در عملیات پوشه");
    } finally {
      setFolderSaving(false);
    }
  }

  async function confirmDeleteItem(force = false) {
    if (!deleteItem) return;
    try {
      const response = await fetch(
        `/admins/api/media/${deleteItem.id}${force ? "?force=1" : ""}`,
        { method: "DELETE" },
      );
      const result = (await response.json()) as {
        ok: boolean;
        error?: { message?: string; usage?: number; usedIn?: string[] };
      };
      if (!response.ok || !result.ok) {
        if (response.status === 409 && result.error) {
          setDeleteItemUsage({
            usage: result.error.usage ?? 0,
            usedIn: result.error.usedIn ?? [],
          });
          return;
        }
        toast.error(result.error?.message ?? "حذف فایل ناموفق بود.");
        return;
      }
      toast.success("فایل حذف شد");
      setDeleteItem(null);
      setDeleteItemUsage(null);
      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      await loadMedia({ filters, page: nextPage, pageSize });
    } catch {
      toast.error("خطا در حذف فایل");
    }
  }

  async function confirmDeleteFolder() {
    if (!deleteFolder) return;
    const target = deleteFolder;
    try {
      const response = await fetch(`/admins/api/media/folders/${target.id}`, { method: "DELETE" });
      const result = (await response.json()) as { ok: boolean; error?: { message?: string } };
      if (!response.ok || !result.ok) {
        toast.error(result.error?.message ?? "حذف پوشه ناموفق بود.");
        return;
      }
      toast.success("پوشه حذف شد");
      setDeleteFolder(null);
      const nextFilters = filters.folderId === target.id ? { ...filters, folderId: "" } : filters;
      if (nextFilters !== filters) setFilters(nextFilters);
      await loadMedia({ filters: nextFilters, page: 1, pageSize });
    } catch {
      toast.error("خطا در حذف پوشه");
    }
  }

  async function copyUrl(path: string) {
    try {
      await navigator.clipboard.writeText(path);
      toast.success("آدرس فایل کپی شد");
    } catch {
      toast.error("کپی آدرس ممکن نشد");
    }
  }

  const uploadFolderId =
    filters.folderId && filters.folderId !== "uncategorized" ? filters.folderId : null;
  const uploadFolderLabel = uploadFolderId
    ? folders.find((folder) => folder.id === uploadFolderId)?.name ?? null
    : null;
  const activeFolderName =
    filters.folderId === "uncategorized"
      ? "بدون پوشه"
      : filters.folderId
        ? folders.find((folder) => folder.id === filters.folderId)?.name ?? null
        : null;
  const hasActiveFilters = Boolean(filters.q || filters.type || filters.folderId);
  const previewLive = previewItem ? items.find((item) => item.id === previewItem.id) ?? previewItem : null;

  function eventHasFiles(event: React.DragEvent<HTMLDivElement>): boolean {
    const types = event.dataTransfer?.types;
    return Boolean(types && Array.from(types).includes("Files"));
  }

  function handleDragEnter(event: React.DragEvent<HTMLDivElement>) {
    if (!eventHasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setDragActive(true);
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    if (!eventHasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    if (!eventHasFiles(event)) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragActive(false);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    if (!eventHasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragActive(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length === 0) return;
    uploadQueue.addFiles(files, { folderId: uploadFolderId });
    setUploadOpen(true);
  }

  return (
    <div
      className="relative flex flex-col gap-4"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {dragActive ? (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-brand-navy-dark/55 p-6 backdrop-blur-sm">
          <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-white/70 bg-white/10 px-8 py-10 text-center text-white shadow-2xl">
            <span className="grid size-16 place-items-center rounded-2xl bg-white text-brand-red shadow-lg">
              <CloudUpload className="size-8" aria-hidden="true" />
            </span>
            <p className="text-lg font-extrabold">فایل‌ها را برای آپلود رها کنید</p>
            <p className="text-xs leading-6 text-white/80">
              تصاویر، ویدیوها و PDF به‌طور هم‌زمان آپلود می‌شوند
              {activeFolderName ? ` و در پوشه «${activeFolderName}» قرار می‌گیرند.` : " و به کتابخانه اضافه می‌شوند."}
            </p>
          </div>
        </div>
      ) : null}

      <div data-tour="media-stats" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={<Library className="size-5" aria-hidden="true" />}
          label="کل فایل‌های کتابخانه"
          value={formatNumberFa(stats.total)}
          hint={`${formatNumberFa(stats.counts.image)} تصویر • ${formatNumberFa(stats.counts.video)} ویدیو • ${formatNumberFa(stats.counts.pdf)} سند`}
          tone="navy"
        />
        <StatCard
          icon={<HardDrive className="size-5" aria-hidden="true" />}
          label="حجم کل فایل‌ها"
          value={formatBytes(stats.totalSizeBytes)}
          hint="پس از بهینه‌سازی خودکار"
          tone="slate"
        />
        <StatCard
          icon={
            stats.optimizing > 0 ? (
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-5" aria-hidden="true" />
            )
          }
          label="در حال بهینه‌سازی"
          value={formatNumberFa(stats.optimizing)}
          hint={stats.optimizing > 0 ? "پردازش پس‌زمینه در جریان است" : "همه تصاویر آماده‌اند"}
          tone={stats.optimizing > 0 ? "amber" : "green"}
        />
        <StatCard
          icon={<FolderOpen className="size-5" aria-hidden="true" />}
          label="پوشه‌ها"
          value={formatNumberFa(folders.length)}
          hint={`${formatNumberFa(counts.uncategorized)} فایل بدون پوشه`}
          tone="red"
        />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside data-tour="media-folders" className="hidden lg:block">
          <div className="sticky top-4 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between gap-2 px-1 pt-1">
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-brand-navy">
                <FolderOpen className="size-4" aria-hidden="true" />
                پوشه‌ها
              </p>
              <button
                type="button"
                data-tour="media-folder-create"
                onClick={() => setFolderDialog({ open: true, name: "" })}
                aria-label="ایجاد پوشه جدید"
                title="پوشه جدید"
                className="grid size-8 place-items-center rounded-lg bg-brand-navy-soft text-brand-navy transition hover:bg-brand-navy hover:text-white"
              >
                <FolderPlus className="size-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="پوشه‌های رسانه" className="flex flex-col gap-1">
              <FolderNavButton
                active={filters.folderId === ""}
                icon={<Library className="size-4" aria-hidden="true" />}
                label="همه فایل‌ها"
                count={counts.all}
                onClick={() => changeFilter({ folderId: "" })}
              />
              <FolderNavButton
                active={filters.folderId === "uncategorized"}
                icon={<FolderOpen className="size-4" aria-hidden="true" />}
                label="بدون پوشه"
                count={counts.uncategorized}
                onClick={() => changeFilter({ folderId: "uncategorized" })}
              />

              {folders.length > 0 ? (
                <div className="my-1.5 flex items-center gap-2 px-2 text-[10px] font-bold text-slate-400">
                  <span>پوشه‌های سفارشی</span>
                  <span className="h-px flex-1 bg-slate-100" aria-hidden="true" />
                </div>
              ) : null}

              {folders.map((folder) => {
                const active = filters.folderId === folder.id;
                return (
                  <div
                    key={folder.id}
                    className={cn(
                      "flex items-center gap-0.5 rounded-xl border px-1 py-0.5 transition",
                      active
                        ? "border-brand-navy/15 bg-brand-navy-soft"
                        : "border-transparent hover:bg-slate-50",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => changeFilter({ folderId: folder.id })}
                      aria-current={active ? "true" : undefined}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-start text-xs font-bold transition"
                    >
                      <FolderInput
                        className={cn(
                          "size-4 shrink-0",
                          active ? "text-brand-navy" : "text-slate-400",
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate",
                          active ? "text-brand-navy" : "text-slate-600",
                        )}
                        dir="auto"
                      >
                        {folder.name}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          active ? "bg-white text-brand-navy" : "bg-slate-100 text-slate-500",
                        )}
                      >
                        {formatNumberFa(folder.itemCount)}
                      </span>
                    </button>
                    {active ? (
                      <span className="flex shrink-0 items-center gap-0.5 pe-0.5">
                        <button
                          type="button"
                          aria-label={`ویرایش پوشه ${folder.name}`}
                          title="ویرایش پوشه"
                          className="grid size-7 place-items-center rounded-lg text-slate-500 transition hover:bg-white hover:text-brand-navy"
                          onClick={() => setFolderDialog({ open: true, id: folder.id, name: folder.name })}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`حذف پوشه ${folder.name}`}
                          title="حذف پوشه"
                          className="grid size-7 place-items-center rounded-lg text-slate-500 transition hover:bg-white hover:text-brand-red"
                          onClick={() => setDeleteFolder(folder)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    ) : null}
                  </div>
                );
              })}

              {folders.length === 0 ? (
                <p className="px-2 py-3 text-center text-[11px] leading-5 text-slate-400">
                  هنوز پوشه‌ای ساخته نشده است.
                </p>
              ) : null}
            </nav>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-1 w-full justify-center"
              onClick={() => setFolderDialog({ open: true, name: "" })}
            >
              <FolderPlus aria-hidden="true" />
              پوشه جدید
            </Button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
              <div data-tour="media-search" className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={filters.q}
                  aria-label="جست‌وجو در رسانه"
                  placeholder="جست‌وجوی نام فایل…"
                  className="h-10 min-h-10 ps-9"
                  onChange={(event) => handleSearchChange(event.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  data-tour="media-type-filter"
                  role="group"
                  aria-label="فیلتر نوع فایل"
                  className="scrollbar-hide flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-slate-100 p-1"
                >
                  {MEDIA_TYPE_OPTIONS.map((option) => {
                    const active = filters.type === option.value;
                    return (
                      <button
                        key={option.value || "all"}
                        type="button"
                        aria-pressed={active}
                        onClick={() => changeFilter({ type: option.value })}
                        className={cn(
                          "shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition",
                          active
                            ? "bg-white text-brand-navy shadow-sm"
                            : "text-slate-500 hover:text-slate-800",
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                <Button
                  type="button"
                  data-tour="media-upload-button"
                  className="h-10 min-h-10"
                  onClick={() => setUploadOpen(true)}
                >
                  <CloudUpload aria-hidden="true" />
                  آپلود فایل
                  {uploadQueue.activeCount > 0 ? (
                    <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                      {formatNumberFa(uploadQueue.activeCount)}
                    </span>
                  ) : null}
                </Button>

                <Button
                  type="button"
                  data-tour="media-sync-button"
                  variant="outline"
                  className="h-10 min-h-10"
                  onClick={() => void handleImport()}
                  disabled={importing}
                  title="ورود فایل‌های موجود در پوشه uploads به کتابخانه"
                >
                  {importing ? (
                    <LoaderCircle className="animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw aria-hidden="true" />
                  )}
                  همگام‌سازی
                </Button>
              </div>
            </div>

            <div
              data-tour="media-folders"
              className="scrollbar-hide -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5 lg:hidden"
            >
              <MobileFolderChip
                active={filters.folderId === ""}
                label="همه"
                count={counts.all}
                onClick={() => changeFilter({ folderId: "" })}
              />
              <MobileFolderChip
                active={filters.folderId === "uncategorized"}
                label="بدون پوشه"
                count={counts.uncategorized}
                onClick={() => changeFilter({ folderId: "uncategorized" })}
              />
              {folders.map((folder) => {
                const active = filters.folderId === folder.id;
                if (active) {
                  return (
                    <div
                      key={folder.id}
                      className="flex h-9 shrink-0 items-center gap-1 rounded-full border border-brand-navy bg-brand-navy py-1 pe-1 ps-3 text-xs font-bold text-white shadow-sm"
                    >
                      <FolderInput className="size-3.5" aria-hidden="true" />
                      <span className="max-w-32 truncate" dir="auto">
                        {folder.name}
                      </span>
                      <span className="rounded-full bg-white/20 px-1.5 text-[10px] tabular-nums">
                        {formatNumberFa(folder.itemCount)}
                      </span>
                      <button
                        type="button"
                        aria-label="ویرایش پوشه"
                        className="grid size-6 place-items-center rounded-full bg-white/15 transition hover:bg-white/30"
                        onClick={() => setFolderDialog({ open: true, id: folder.id, name: folder.name })}
                      >
                        <Pencil className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="حذف پوشه"
                        className="grid size-6 place-items-center rounded-full bg-white/15 transition hover:bg-white/30"
                        onClick={() => setDeleteFolder(folder)}
                      >
                        <Trash2 className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  );
                }
                return (
                  <MobileFolderChip
                    key={folder.id}
                    active={false}
                    label={folder.name}
                    count={folder.itemCount}
                    onClick={() => changeFilter({ folderId: folder.id })}
                  />
                );
              })}
              <button
                type="button"
                data-tour="media-folder-create"
                onClick={() => setFolderDialog({ open: true, name: "" })}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-brand-navy/40 hover:text-brand-navy"
              >
                <FolderPlus className="size-3.5" aria-hidden="true" />
                پوشه جدید
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs font-medium text-slate-500">
              <span className="font-extrabold tabular-nums text-slate-700">{formatNumberFa(total)}</span>{" "}
              فایل
              {activeFolderName ? (
                <>
                  {" "}
                  در پوشه <span className="font-bold text-brand-navy">«{activeFolderName}»</span>
                </>
              ) : null}
              {filters.q ? (
                <>
                  {" "}
                  برای <span className="font-bold text-slate-700">«{filters.q}»</span>
                </>
              ) : null}
            </p>
            <div className="flex items-center gap-2">
              {refreshing ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  در حال به‌روزرسانی…
                </span>
              ) : null}
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[11px] font-bold text-brand-red transition hover:text-brand-red-dark"
                >
                  پاک‌کردن فیلترها
                </button>
              ) : null}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="aspect-[4/3] animate-pulse bg-slate-100" />
                  <div className="flex flex-col gap-2 p-3">
                    <div className="h-3 w-3/4 animate-pulse rounded-full bg-slate-100" />
                    <div className="h-2.5 w-1/2 animate-pulse rounded-full bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div data-tour="media-grid" className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <EmptyState
                icon={SearchX}
                title="رسانه‌ای یافت نشد"
                description={
                  hasActiveFilters
                    ? "فیلترها یا عبارت جست‌وجو را تغییر دهید."
                    : "هنوز فایلی آپلود نشده است. اولین فایل را آپلود کنید."
                }
                action={
                  hasActiveFilters ? (
                    <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                      پاک‌کردن فیلترها
                    </Button>
                  ) : (
                    <Button type="button" onClick={() => setUploadOpen(true)}>
                      <Plus aria-hidden="true" />
                      آپلود اولین فایل
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <div data-tour="media-grid" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {items.map((item, index) => (
                <MediaTile
                  key={item.id}
                  item={item}
                  tour={index === 0 ? "media-tile-first" : undefined}
                  onPreview={() => setPreviewItem(item)}
                  onCopy={() => void copyUrl(item.path)}
                  onDelete={() => {
                    setDeleteItem(item);
                    setDeleteItemUsage(null);
                  }}
                />
              ))}
            </div>
          )}

          {total > 0 ? (
            <div data-tour="media-pagination">
              <MediaPagination
                page={page}
                pageSize={pageSize}
                total={total}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                disabled={loading}
              />
            </div>
          ) : null}
        </div>
      </div>

      <MediaUploadDrawer
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        queue={uploadQueue}
        folderId={uploadFolderId}
        folderLabel={uploadFolderLabel}
      />

      <MediaDetailDialog
        item={previewLive}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
        onCopy={(path) => void copyUrl(path)}
      />

      <Dialog
        open={folderDialog.open}
        onOpenChange={(open) => setFolderDialog((prev) => ({ ...prev, open }))}
      >
        <DialogContent closeLabel="بستن" className="max-w-md">
          <DialogHeader>
            <DialogTitle>{folderDialog.id ? "ویرایش پوشه" : "پوشه جدید"}</DialogTitle>
            <DialogDescription>
              فایل‌های رسانه را می‌توانید در پوشه‌ها سازمان‌دهی کنید.
            </DialogDescription>
          </DialogHeader>
          <div data-tour="media-folder-name" className="mt-4 flex flex-col gap-2">
            <Label htmlFor="folder-name">نام پوشه</Label>
            <Input
              id="folder-name"
              value={folderDialog.name}
              maxLength={255}
              onChange={(event) =>
                setFolderDialog((prev) => ({ ...prev, name: event.target.value }))
              }
              placeholder="مثلاً: تصاویر محصولات"
              onKeyDown={(event) => {
                if (event.key === "Enter") void submitFolder();
              }}
            />
          </div>
          <div data-tour="media-folder-actions" className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setFolderDialog({ open: false, name: "" })}>
              انصراف
            </Button>
            <Button
              onClick={() => void submitFolder()}
              disabled={!folderDialog.name.trim() || folderSaving}
            >
              {folderSaving ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
              {folderDialog.id ? "ذخیره تغییرات" : "ایجاد پوشه"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteFolder)}
        onOpenChange={(open) => {
          if (!open) setDeleteFolder(null);
        }}
        title="حذف پوشه"
        description={
          deleteFolder && deleteFolder.itemCount > 0
            ? `پوشه «${deleteFolder.name}» شامل ${formatNumberFa(
                deleteFolder.itemCount,
              )} فایل است. با حذف، فایل‌ها به «بدون پوشه» منتقل می‌شوند و حذف نمی‌شوند.`
            : `پوشه «${deleteFolder?.name ?? ""}» حذف شود؟`
        }
        confirmLabel="حذف پوشه"
        onConfirm={confirmDeleteFolder}
      />

      <ConfirmDialog
        open={Boolean(deleteItem)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteItem(null);
            setDeleteItemUsage(null);
          }
        }}
        title="حذف فایل رسانه"
        description={
          deleteItemUsage
            ? `این فایل در ${formatNumberFa(
                deleteItemUsage.usage,
              )} مورد استفاده شده است (${deleteItemUsage.usedIn.join(
                "، ",
              )}). برای حذف، دوباره تأیید کنید.`
            : `فایل «${deleteItem?.name ?? ""}» برای همیشه حذف شود؟`
        }
        confirmLabel={deleteItemUsage ? "حذف با وجود استفاده" : "حذف فایل"}
        onConfirm={() => confirmDeleteItem(Boolean(deleteItemUsage))}
      />
    </div>
  );
}

const STAT_TONES = {
  navy: "bg-brand-navy-soft text-brand-navy",
  slate: "bg-slate-100 text-slate-600",
  amber: "bg-amber-50 text-amber-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-brand-red",
} as const;

function StatCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  tone: keyof typeof STAT_TONES;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", STAT_TONES[tone])}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-slate-500">{label}</p>
        <p className="mt-0.5 truncate text-lg font-extrabold tabular-nums text-brand-navy sm:text-xl">
          <span dir="ltr" className="inline-block">
            {value}
          </span>
        </p>
        <p className="mt-0.5 line-clamp-2 text-[10px] font-medium leading-4 text-slate-400" title={hint}>
          {hint}
        </p>
      </div>
    </div>
  );
}

function FolderNavButton({
  active,
  icon,
  label,
  count,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-start text-xs font-bold transition",
        active
          ? "border-brand-navy bg-brand-navy text-white shadow-sm"
          : "border-transparent text-slate-600 hover:bg-slate-50",
      )}
    >
      <span className={cn("shrink-0", active ? "text-white" : "text-slate-400")}>{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span
        className={cn(
          "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
          active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
        )}
      >
        {formatNumberFa(count)}
      </span>
    </button>
  );
}

function MobileFolderChip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition",
        active
          ? "border-brand-red bg-brand-red text-white shadow-sm"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
      )}
    >
      <span className="max-w-32 truncate" dir="auto">
        {label}
      </span>
      <span
        className={cn(
          "rounded-full px-1.5 text-[10px] tabular-nums",
          active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
        )}
      >
        {formatNumberFa(count)}
      </span>
    </button>
  );
}
