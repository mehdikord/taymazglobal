"use client";

import {
  CloudUpload,
  FolderOpen,
  ImagePlus,
  Search,
  SearchX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/admin/empty-state";
import {
  buildMediaQuery,
  fetchMediaLibrary,
  formatNumberFa,
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_OPTIONS,
  type MediaFolderClient,
  type MediaItemClient,
  type MediaPageSize,
  type MediaTypeValue,
} from "@/components/admin/media/helpers";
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
import { Select } from "@/components/ui/select";
import { DEFAULT_MEDIA_PAGE_SIZE } from "@/lib/media/constants";
import { cn } from "@/lib/utils";

export type MediaPickerMode = "single" | "multiple";

export type PickedMediaItem = {
  path: string;
  type: MediaTypeValue;
};

type MediaPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: MediaPickerMode;
  seedPaths?: string[];
  /** نوع رسانه‌های انتخاب‌شده قبلی برای حفظ نوع هنگام تأیید. */
  seedItems?: PickedMediaItem[];
  maxItems?: number;
  /** فقط رسانه‌های این نوع‌ها در لیست و آپلود قابل انتخاب هستند. */
  allowedTypes?: readonly MediaTypeValue[];
  onConfirm: (paths: string[], items?: PickedMediaItem[]) => void;
};

type PickerFilters = {
  q: string;
  type: "" | MediaTypeValue;
  folderId: string;
};

const EMPTY_FILTERS: PickerFilters = { q: "", type: "", folderId: "" };

export function MediaPickerDialog({
  open,
  onOpenChange,
  mode = "single",
  seedPaths = [],
  seedItems = [],
  maxItems = 1,
  allowedTypes,
  onConfirm,
}: MediaPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <MediaPickerBody
          mode={mode}
          seedPaths={seedPaths}
          seedItems={seedItems}
          maxItems={maxItems}
          allowedTypes={allowedTypes}
          onConfirm={onConfirm}
          onOpenChange={onOpenChange}
        />
      ) : null}
    </Dialog>
  );
}

type MediaPickerBodyProps = {
  mode: MediaPickerMode;
  seedPaths: string[];
  seedItems: PickedMediaItem[];
  maxItems: number;
  allowedTypes?: readonly MediaTypeValue[];
  onConfirm: (paths: string[], items?: PickedMediaItem[]) => void;
  onOpenChange: (open: boolean) => void;
};

function MediaPickerBody({
  mode,
  seedPaths,
  seedItems,
  maxItems,
  allowedTypes,
  onConfirm,
  onOpenChange,
}: MediaPickerBodyProps) {
  const [items, setItems] = useState<MediaItemClient[]>([]);
  const [folders, setFolders] = useState<MediaFolderClient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<MediaPageSize>(DEFAULT_MEDIA_PAGE_SIZE);
  const [filters, setFilters] = useState<PickerFilters>(EMPTY_FILTERS);
  const [selection, setSelection] = useState<string[]>(() => (mode === "multiple" ? seedPaths : []));
  const [selectedTypes, setSelectedTypes] = useState<Record<string, MediaTypeValue>>(() =>
    Object.fromEntries(seedItems.map((item) => [item.path, item.type])),
  );
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);

  const allowedTypesKey = allowedTypes?.join(",") ?? "";
  const restrictedTypes = useMemo<readonly MediaTypeValue[] | undefined>(() => {
    if (!allowedTypesKey) return undefined;
    const types = allowedTypesKey.split(",") as MediaTypeValue[];
    return types.length < MEDIA_TYPE_OPTIONS.length - 1 ? types : undefined;
  }, [allowedTypesKey]);
  const typeOptions = MEDIA_TYPE_OPTIONS.filter(
    (option) => !option.value || !allowedTypes || allowedTypes.includes(option.value),
  );
  const allowedTypeLabel =
    allowedTypes && allowedTypes.length > 0
      ? allowedTypes.map((type) => MEDIA_TYPE_LABELS[type]).join("، ")
      : null;

  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef({ filters, page, pageSize });

  useEffect(() => {
    stateRef.current = { filters, page, pageSize };
  }, [filters, page, pageSize]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, []);

  const load = useCallback(
    async (params: { filters: PickerFilters; page: number; pageSize: MediaPageSize }) => {
      const requestId = ++requestIdRef.current;
      try {
        const result = await fetchMediaLibrary(
          buildMediaQuery({
            q: params.filters.q || undefined,
            type: params.filters.type || undefined,
            types: params.filters.type ? undefined : restrictedTypes,
            folderId: params.filters.folderId || undefined,
            page: params.page,
            pageSize: params.pageSize,
          }),
        );
        if (!mountedRef.current || requestId !== requestIdRef.current) return;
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
      } finally {
        if (mountedRef.current && requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [restrictedTypes],
  );

  useEffect(() => {
    // بارگذاری اولیه پس از mount؛ حالت loading از قبل true است.
    void load({ filters: EMPTY_FILTERS, page: 1, pageSize: DEFAULT_MEDIA_PAGE_SIZE });
  }, [load]);

  /** بارگذاری با نمایش حالت اسکلت (برای تغییر فیلترها، صفحه و اندازه صفحه). */
  const loadWithLoading = useCallback(
    (params: { filters: PickerFilters; page: number; pageSize: MediaPageSize }) => {
      setLoading(true);
      void load(params);
    },
    [load],
  );

  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => {
      const current = stateRef.current;
      void load({ filters: current.filters, page: current.page, pageSize: current.pageSize });
    }, 300);
  }, [load]);

  const uploadQueue = useMediaUploadQueue({
    allowedTypes,
    onUploaded: (media) => {
      scheduleRefresh();
      setSelectedTypes((prev) => ({ ...prev, [media.path]: media.type }));
      setSelection((prev) => {
        if (prev.includes(media.path)) return prev;
        if (mode === "single") return prev.length > 0 ? prev : [media.path];
        if (prev.length >= maxItems) return prev;
        return [...prev, media.path];
      });
    },
    onOptimized: scheduleRefresh,
  });

  const hasProcessingItems = items.some(
    (item) => item.optimizationStatus === "pending" || item.optimizationStatus === "processing",
  );

  useEffect(() => {
    if (!hasProcessingItems) return;
    const interval = setInterval(() => {
      const current = stateRef.current;
      void load({ filters: current.filters, page: current.page, pageSize: current.pageSize });
    }, 1600);
    return () => clearInterval(interval);
  }, [hasProcessingItems, load]);

  function changeFilter(patch: Partial<PickerFilters>) {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    const nextFilters = { ...filters, ...patch };
    setFilters(nextFilters);
    loadWithLoading({ filters: nextFilters, page: 1, pageSize });
  }

  function handleSearchChange(value: string) {
    setFilters((prev) => ({ ...prev, q: value }));
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      const current = stateRef.current;
      loadWithLoading({
        filters: { ...current.filters, q: value },
        page: 1,
        pageSize: current.pageSize,
      });
    }, 320);
  }

  function clearFilters() {
    changeFilter(EMPTY_FILTERS);
  }

  function handlePageChange(nextPage: number) {
    if (nextPage === page) return;
    loadWithLoading({ filters, page: nextPage, pageSize });
  }

  function handlePageSizeChange(nextPageSize: MediaPageSize) {
    if (nextPageSize === pageSize) return;
    loadWithLoading({ filters, page: 1, pageSize: nextPageSize });
  }

  function toggleSelect(path: string, type: MediaTypeValue) {
    if (mode === "single") {
      setSelection([path]);
      setSelectedTypes((prev) => ({ ...prev, [path]: type }));
      return;
    }
    if (selection.includes(path)) {
      setSelection(selection.filter((selectedPath) => selectedPath !== path));
      setSelectedTypes((prev) => {
        if (!(path in prev)) return prev;
        const next = { ...prev };
        delete next[path];
        return next;
      });
      return;
    }
    if (selection.length >= maxItems) {
      toast.warning(`حداکثر ${formatNumberFa(maxItems)} فایل می‌توانید انتخاب کنید.`);
      return;
    }
    setSelection([...selection, path]);
    setSelectedTypes((prev) => ({ ...prev, [path]: type }));
  }

  function handleConfirm() {
    if (selection.length === 0) return;
    onConfirm(
      selection,
      selection.map((path) => ({ path, type: selectedTypes[path] ?? "image" })),
    );
    onOpenChange(false);
  }

  const hasActiveFilters = Boolean(filters.q || filters.type || filters.folderId);
  const uploadFolderId = filters.folderId && filters.folderId !== "uncategorized" ? filters.folderId : null;
  const uploadFolderLabel = uploadFolderId
    ? folders.find((folder) => folder.id === uploadFolderId)?.name ?? null
    : null;

  return (
    <>
      <DialogContent
        closeLabel="بستن"
        className="flex max-h-[min(92vh,62rem)] w-[min(calc(100%_-_1.5rem),72rem)] max-w-none flex-col gap-0 overflow-hidden p-0"
      >
        <DialogHeader className="border-b border-slate-100 px-5 py-4">
          <DialogTitle className="text-lg">انتخاب از رسانه</DialogTitle>
          <DialogDescription className="text-xs leading-6">
            {allowedTypeLabel ? `فقط ${allowedTypeLabel} قابل انتخاب و آپلود است. ` : null}
            از کتابخانه رسانه انتخاب کنید یا فایل جدیدی آپلود نمایید. تصاویر جدید به‌صورت خودکار بهینه
            می‌شوند.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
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
              <div className="flex items-center gap-2">
                <Select
                  aria-label="فیلتر پوشه"
                  value={filters.folderId}
                  onChange={(event) => changeFilter({ folderId: event.target.value })}
                  className="h-10 min-h-10 w-auto min-w-36 text-xs font-bold"
                >
                  <option value="">همه پوشه‌ها</option>
                  <option value="uncategorized">بدون پوشه</option>
                  {folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name} ({formatNumberFa(folder.itemCount)})
                    </option>
                  ))}
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 min-h-10 shrink-0"
                  onClick={() => setUploadOpen(true)}
                >
                  <CloudUpload aria-hidden="true" />
                  آپلود
                  {uploadQueue.activeCount > 0 ? (
                    <span className="rounded-full bg-brand-navy-soft px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-brand-navy">
                      {formatNumberFa(uploadQueue.activeCount)}
                    </span>
                  ) : null}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label="فیلتر نوع فایل" className="flex flex-wrap gap-1.5">
                {typeOptions.map((option) => {
                  const active = filters.type === option.value;
                  return (
                    <button
                      key={option.value || "all"}
                      type="button"
                      aria-pressed={active}
                      onClick={() => changeFilter({ type: option.value })}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                        active
                          ? "bg-brand-red text-white shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-bold text-brand-red transition hover:text-brand-red-dark"
                  >
                    پاک‌کردن فیلترها
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-hidden="true">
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
              <EmptyState
                icon={SearchX}
                title="رسانه‌ای یافت نشد"
                description={
                  hasActiveFilters
                    ? "فیلترها یا عبارت جست‌وجو را تغییر دهید."
                    : "هنوز فایلی آپلود نشده است."
                }
                action={
                  hasActiveFilters ? (
                    <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                      پاک‌کردن فیلترها
                    </Button>
                  ) : (
                    <Button type="button" size="sm" onClick={() => setUploadOpen(true)}>
                      <CloudUpload aria-hidden="true" />
                      آپلود اولین فایل
                    </Button>
                  )
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((item) => (
                  <MediaTile
                    key={item.id}
                    item={item}
                    selectable
                    selected={selection.includes(item.path)}
                    onSelect={() => toggleSelect(item.path, item.type)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {total > 0 ? (
          <MediaPagination
            compact
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            disabled={loading}
            className="border-t border-slate-100 bg-slate-50/40"
          />
        ) : null}

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {mode === "multiple" ? (
              <span className="truncate text-xs font-bold text-slate-600">
                <span className="tabular-nums">{formatNumberFa(selection.length)}</span> /{" "}
                <span className="tabular-nums">{formatNumberFa(maxItems)}</span> فایل انتخاب شده
              </span>
            ) : (
              <span className="truncate text-xs font-bold text-slate-600">
                {selection.length > 0 ? "یک فایل انتخاب شده است" : "هیچ فایلی انتخاب نشده است"}
              </span>
            )}
            <span className="hidden items-center gap-1 text-xs font-medium text-slate-400 sm:flex">
              <FolderOpen className="size-3.5" aria-hidden="true" />
              {formatNumberFa(total)} فایل
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button type="button" size="sm" disabled={selection.length === 0} onClick={handleConfirm}>
              <ImagePlus aria-hidden="true" />
              {mode === "multiple"
                ? selection.length > 0
                  ? `انتخاب ${formatNumberFa(selection.length)} فایل`
                  : "انتخاب"
                : "انتخاب فایل"}
            </Button>
          </div>
        </div>
      </DialogContent>

      <MediaUploadDrawer
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        queue={uploadQueue}
        folderId={uploadFolderId}
        folderLabel={uploadFolderLabel}
        allowedTypes={allowedTypes}
      />
    </>
  );
}
