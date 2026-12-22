"use client";

import {
  Check,
  Copy,
  FileText,
  Folder,
  ImageOff,
  LoaderCircle,
  Maximize2,
  Play,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import {
  formatBytes,
  formatNumberFa,
  MEDIA_TYPE_LABELS,
  savingsPercent,
  type MediaItemClient,
} from "@/components/admin/media/helpers";
import { cn } from "@/lib/utils";

type MediaTileProps = {
  item: MediaItemClient;
  selected?: boolean;
  onSelect?: () => void;
  selectable?: boolean;
  onCopy?: () => void;
  onDelete?: () => void;
  onPreview?: () => void;
  className?: string;
  tour?: string;
};

export function MediaTile({
  item,
  selected = false,
  onSelect,
  selectable = false,
  onCopy,
  onDelete,
  onPreview,
  className,
  tour,
}: MediaTileProps) {
  const isImage = item.type === "image";
  const isVideo = item.type === "video";
  const isProcessing =
    item.optimizationStatus === "pending" || item.optimizationStatus === "processing";
  const isOptimizationFailed = item.optimizationStatus === "failed";
  const savings = savingsPercent(item.originalSizeBytes, item.sizeBytes);
  const [failedImagePath, setFailedImagePath] = useState<string | null>(null);
  const imageFailed = failedImagePath === item.path;

  const content = (
    <>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-50">
        {isImage ? (
          imageFailed ? (
            <span className="grid size-full place-items-center bg-gradient-to-br from-slate-50 to-slate-100 text-slate-300">
              <span className="flex flex-col items-center gap-1.5">
                <ImageOff className="size-9" aria-hidden="true" />
                <span className="text-[10px] font-extrabold text-slate-400">فایل در دسترس نیست</span>
              </span>
            </span>
          ) : (
            <Image
              src={item.path}
              alt={item.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 260px"
              className="object-cover transition duration-300 group-hover:scale-[1.03]"
              onError={() => setFailedImagePath(item.path)}
            />
          )
        ) : isVideo ? (
          <>
            <video
              src={item.path}
              preload="metadata"
              muted
              playsInline
              className="size-full object-cover"
              aria-label={item.name}
            />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-10 place-items-center rounded-full bg-black/45 text-white shadow-sm backdrop-blur-sm transition group-hover:scale-105">
                <Play className="ms-0.5 size-4 fill-current" aria-hidden="true" />
              </span>
            </span>
          </>
        ) : (
          <span className="grid size-full place-items-center bg-gradient-to-br from-slate-50 to-slate-100 text-slate-300">
            <span className="flex flex-col items-center gap-1.5">
              <FileText className="size-11" aria-hidden="true" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {isImage ? "تصویر" : item.mimeType === "application/pdf" ? "PDF" : "سند"}
              </span>
            </span>
          </span>
        )}

        <span className="absolute start-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-sm">
          {MEDIA_TYPE_LABELS[item.type] ?? item.type}
        </span>

        {isProcessing ? (
          <span className="absolute bottom-2 start-2 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-amber-700 shadow-sm backdrop-blur">
            <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
            در حال بهینه‌سازی…
          </span>
        ) : null}

        {isOptimizationFailed ? (
          <span
            title="بهینه‌سازی انجام نشد؛ فایل اصلی حفظ شده است."
            className="absolute bottom-2 start-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-brand-red shadow-sm backdrop-blur"
          >
            <TriangleAlert className="size-3" aria-hidden="true" />
            بهینه‌سازی ناموفق
          </span>
        ) : null}

        {selectable && selected ? (
          <span className="absolute end-2 top-2 grid size-7 place-items-center rounded-full bg-brand-red text-white shadow-sm ring-2 ring-white">
            <Check className="size-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-col gap-1 px-3 py-2.5">
        <span
          className="truncate text-xs font-extrabold text-slate-700 transition-colors group-hover:text-brand-navy"
          dir="auto"
          title={item.name}
        >
          {item.name}
        </span>
        <div className="flex min-w-0 items-center gap-1.5 text-[10px] font-medium text-slate-400">
          <span className="shrink-0 font-bold tabular-nums text-slate-500" dir="ltr">
            {formatBytes(item.sizeBytes)}
          </span>
          {savings > 0 ? (
            <span className="shrink-0 rounded-full bg-emerald-50 px-1.5 py-0.5 font-bold tabular-nums text-emerald-600">
              ٪−{formatNumberFa(savings)}
            </span>
          ) : null}
          {item.width && item.height ? (
            <span className="hidden shrink-0 tabular-nums sm:inline" dir="ltr">
              {formatNumberFa(item.width)}×{formatNumberFa(item.height)}
            </span>
          ) : null}
          {item.folderName ? (
            <span className="ms-auto inline-flex min-w-0 items-center gap-0.5 text-slate-400">
              <Folder className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.folderName}</span>
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  const actions =
    !selectable && (onPreview || onCopy || onDelete) ? (
      <span className="absolute end-2 top-2 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        {onPreview ? (
          <button
            type="button"
            onClick={onPreview}
            aria-label={`مشاهده ${item.name}`}
            className="grid size-8 place-items-center rounded-lg bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-brand-navy"
          >
            <Maximize2 className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {onCopy ? (
          <button
            type="button"
            onClick={onCopy}
            aria-label="کپی آدرس فایل"
            className="grid size-8 place-items-center rounded-lg bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-brand-navy"
          >
            <Copy className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            aria-label="حذف فایل"
            className="grid size-8 place-items-center rounded-lg bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:bg-red-50 hover:text-brand-red"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </span>
    ) : null;

  const shellClass = cn(
    "group relative flex w-full flex-col overflow-hidden rounded-2xl border bg-white text-start shadow-sm transition duration-200",
    selectable && selected
      ? "border-brand-red bg-brand-red/[0.03] shadow-md ring-2 ring-brand-red/15"
      : "border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md",
    className,
  );

  if (selectable) {
    return (
      <button
        type="button"
        data-tour={tour}
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={item.name}
        className={shellClass}
      >
        {content}
      </button>
    );
  }

  return (
    <div data-tour={tour} className={shellClass}>
      {onPreview ? (
        <button
          type="button"
          onClick={onPreview}
          aria-label={`مشاهده ${item.name}`}
          className="block w-full cursor-zoom-in text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-red/60"
        >
          {content}
        </button>
      ) : (
        content
      )}
      {actions}
    </div>
  );
}
