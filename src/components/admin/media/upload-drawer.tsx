"use client";

import {
  CircleAlert,
  CircleCheck,
  Clock,
  CloudUpload,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LoaderCircle,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import {
  formatBytes,
  formatNumberFa,
  MEDIA_TYPE_LABELS,
  savingsPercent,
} from "@/components/admin/media/helpers";
import type { MediaUploadQueue, UploadQueueItem } from "@/components/admin/media/media-upload-queue";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { acceptForMediaTypes, UPLOAD_ACCEPT, type MediaTypeValue } from "@/lib/media/constants";
import { cn } from "@/lib/utils";

type MediaUploadDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  queue: MediaUploadQueue;
  folderId?: string | null;
  folderLabel?: string | null;
  allowedTypes?: readonly MediaTypeValue[];
};

const ALL_DRAWER_TYPES: readonly MediaTypeValue[] = ["image", "video", "pdf"];

export function MediaUploadDrawer({
  open,
  onOpenChange,
  queue,
  folderId = null,
  folderLabel = null,
  allowedTypes,
}: MediaUploadDrawerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepthRef = useRef(0);
  const finishedCount = queue.doneCount + queue.errorCount;
  const uploadTypes = allowedTypes && allowedTypes.length > 0 ? allowedTypes : ALL_DRAWER_TYPES;
  const accept = allowedTypes ? acceptForMediaTypes(allowedTypes) : UPLOAD_ACCEPT;

  function handleFiles(files: FileList | File[] | null) {
    if (!files) return;
    const list = Array.from(files);
    if (list.length === 0) return;
    queue.addFiles(list, { folderId });
  }

  function onDrop(event: React.DragEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="end"
        closeLabel="بستن پنجره آپلود"
        className="flex w-[min(94vw,30rem)] flex-col gap-0 overflow-hidden p-0"
      >
        <SheetHeader className="border-b border-slate-100 bg-gradient-to-l from-brand-navy-soft/70 to-white px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-lg">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-navy text-white shadow-sm">
              <CloudUpload className="size-5" aria-hidden="true" />
            </span>
            آپلود فایل‌ها
          </SheetTitle>
          <SheetDescription className="text-xs leading-6">
            آپلود هم‌زمان تصویر و ویدیو؛ تصاویر پس از آپلود به‌صورت خودکار در پس‌زمینه به WebP تبدیل و بهینه
            می‌شوند.
          </SheetDescription>
          {folderLabel ? (
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-navy/10 px-2.5 py-1 text-[11px] font-bold text-brand-navy">
              <FolderOpen className="size-3.5" aria-hidden="true" />
              مقصد: {folderLabel}
            </p>
          ) : null}
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={accept}
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />

          <button
            type="button"
            data-tour="media-upload-dropzone"
            onClick={() => inputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault();
              event.stopPropagation();
              dragDepthRef.current += 1;
              setDragging(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              event.stopPropagation();
              event.dataTransfer.dropEffect = "copy";
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              event.stopPropagation();
              dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
              if (dragDepthRef.current === 0) setDragging(false);
            }}
            onDrop={onDrop}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition",
              dragging
                ? "border-brand-red bg-brand-red/5"
                : "border-slate-200 bg-slate-50/70 hover:border-brand-navy/35 hover:bg-brand-navy-soft/50",
            )}
          >
            <span
              className={cn(
                "grid size-12 place-items-center rounded-2xl transition",
                dragging ? "bg-brand-red text-white" : "bg-white text-brand-navy shadow-sm",
              )}
            >
              <CloudUpload className="size-6" aria-hidden="true" />
            </span>
            <span className="text-sm font-extrabold text-slate-800">
              {dragging ? "فایل‌ها را همین‌جا رها کنید" : "فایل‌ها را اینجا رها کنید"}
            </span>
            <span className="text-xs font-medium text-slate-500">
              یا برای انتخاب از رایانه کلیک کنید — چند فایل به‌طور هم‌زمان پذیرفته می‌شوند
            </span>
            <span className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500">
              {uploadTypes.includes("image") ? (
                <span className="rounded-full bg-white px-2 py-1 ring-1 ring-slate-200">تصویر تا ۵ مگابایت</span>
              ) : null}
              {uploadTypes.includes("video") ? (
                <span className="rounded-full bg-white px-2 py-1 ring-1 ring-slate-200">ویدیو تا ۱۵۰ مگابایت</span>
              ) : null}
              {uploadTypes.includes("pdf") ? (
                <span className="rounded-full bg-white px-2 py-1 ring-1 ring-slate-200">PDF تا ۲۰ مگابایت</span>
              ) : null}
            </span>
          </button>

          {queue.items.length > 0 ? (
            <div className="mt-4 flex flex-col gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-700">
                    پیشرفت کلی
                    <span className="ms-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tabular-nums text-slate-500">
                      {formatNumberFa(queue.items.length)} فایل
                    </span>
                  </p>
                  <span className="text-sm font-extrabold tabular-nums text-brand-navy">
                    ٪{formatNumberFa(queue.overallProgress)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-300",
                      queue.errorCount > 0 && queue.activeCount === 0 ? "bg-amber-500" : "bg-brand-navy",
                    )}
                    style={{ width: `${queue.overallProgress}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-emerald-600">{formatNumberFa(queue.doneCount)} انجام‌شده</span>
                  {queue.optimizingCount > 0 ? (
                    <span className="text-amber-600">
                      {formatNumberFa(queue.optimizingCount)} در حال بهینه‌سازی
                    </span>
                  ) : null}
                  {queue.uploadingCount + queue.queuedCount > 0 ? (
                    <span className="text-brand-navy">
                      {formatNumberFa(queue.uploadingCount + queue.queuedCount)} در صف آپلود
                    </span>
                  ) : null}
                  {queue.errorCount > 0 ? (
                    <span className="text-brand-red">{formatNumberFa(queue.errorCount)} خطا</span>
                  ) : null}
                </div>
              </div>

              {finishedCount > 0 ? (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => queue.clearFinished()}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    پاک‌کردن موارد پایان‌یافته
                  </Button>
                </div>
              ) : null}

              <ul className="flex flex-col gap-2" aria-label="صف آپلود فایل‌ها">
                {queue.items.map((item) => (
                  <UploadQueueRow
                    key={item.id}
                    item={item}
                    onRemove={() => queue.removeItem(item.id)}
                    onRetry={() => queue.retryItem(item.id)}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <div
              data-tour="media-upload-tips"
              className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3 text-[11px] leading-6 text-slate-500"
            >
              <p className="flex items-center gap-1.5 font-bold text-slate-600">
                <Sparkles className="size-3.5 text-amber-500" aria-hidden="true" />
                بهینه‌سازی خودکار تصاویر
              </p>
              تصاویر جدید بدون افت محسوس کیفیت به WebP تبدیل می‌شوند؛ این کار در پس‌زمینه انجام می‌شود و
              آدرس فایل هرگز تغییر نمی‌کند. ویدیوها و PDF بدون تغییر ذخیره می‌شوند.
            </div>
          )}
        </div>

        <div
          data-tour="media-upload-footer"
          className="flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3.5"
        >
          <p className="text-[11px] leading-5 text-slate-500">
            {queue.isBusy
              ? "آپلود و بهینه‌سازی در پس‌زمینه ادامه دارد؛ می‌توانید این پنجره را ببندید."
              : "همه فایل‌ها پردازش شده‌اند."}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            بستن
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function UploadQueueRow({
  item,
  onRemove,
  onRetry,
}: {
  item: UploadQueueItem;
  onRemove: () => void;
  onRetry: () => void;
}) {
  const savings = item.media ? savingsPercent(item.media.originalSizeBytes, item.media.sizeBytes) : 0;
  const isOptimizationFailed =
    item.media?.type === "image" && item.media.optimizationStatus === "failed";

  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200/70">
          {item.previewUrl && item.type === "image" ? (
            <Image
              src={item.previewUrl}
              alt=""
              width={48}
              height={48}
              unoptimized
              className="size-full object-cover"
            />
          ) : item.previewUrl && item.type === "video" ? (
            <>
              <video
                src={item.previewUrl}
                muted
                playsInline
                preload="metadata"
                className="size-full object-cover"
                aria-hidden="true"
              />
              <span className="absolute inset-0 grid place-items-center bg-black/25 text-white">
                <Play className="size-4 fill-current" aria-hidden="true" />
              </span>
            </>
          ) : item.type === "pdf" ? (
            <span className="grid size-full place-items-center text-brand-red">
              <FileText className="size-6" aria-hidden="true" />
            </span>
          ) : (
            <span className="grid size-full place-items-center text-slate-400">
              <ImageIcon className="size-6" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 truncate text-xs font-extrabold text-slate-800" dir="auto" title={item.name}>
              {item.name}
            </p>
            <button
              type="button"
              onClick={onRemove}
              aria-label={
                item.stage === "uploading"
                  ? `لغو آپلود ${item.name}`
                  : item.stage === "optimizing"
                    ? `حذف ${item.name} از فهرست`
                    : `حذف ${item.name} از فهرست`
              }
              className="grid size-7 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-medium text-slate-400">
            <span dir="ltr">{formatBytes(item.sizeBytes)}</span>
            <span aria-hidden="true">•</span>
            <span>{MEDIA_TYPE_LABELS[item.type] ?? "فایل"}</span>
            {item.media && savings > 0 ? (
              <>
                <span aria-hidden="true">•</span>
                <span className="font-bold text-emerald-600">
                  کاهش حجم ٪{formatNumberFa(savings)} (
                  <span dir="ltr">{formatBytes(item.media.sizeBytes)}</span>)
                </span>
              </>
            ) : null}
          </p>

          <div className="mt-2">
            {item.stage === "queued" ? (
              <StatusLine icon={<Clock className="size-3.5" />} tone="slate" label="در انتظار آپلود" />
            ) : null}

            {item.stage === "uploading" ? (
              <>
                <StatusLine
                  icon={<LoaderCircle className="size-3.5 animate-spin" />}
                  tone="navy"
                  label={`در حال آپلود… ٪${formatNumberFa(item.progress)}`}
                />
                <div
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label={`پیشرفت آپلود ${item.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.progress}
                >
                  <div
                    className="h-full rounded-full bg-brand-navy transition-[width] duration-200"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </>
            ) : null}

            {item.stage === "optimizing" ? (
              <>
                <StatusLine
                  icon={<Sparkles className="size-3.5" />}
                  tone="amber"
                  label="بهینه‌سازی و تبدیل به WebP…"
                />
                <div
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-100"
                  role="progressbar"
                  aria-label={`بهینه‌سازی ${item.name}`}
                >
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-amber-400" />
                </div>
                <p className="mt-1 text-[10px] leading-4 text-slate-400">
                  در پس‌زمینه انجام می‌شود؛ نیازی به ماندن در این صفحه نیست.
                </p>
              </>
            ) : null}

            {item.stage === "done" ? (
              <div className="flex flex-col gap-1">
                <StatusLine
                  icon={<CircleCheck className="size-3.5" />}
                  tone={isOptimizationFailed ? "amber" : "green"}
                  label={isOptimizationFailed ? "آپلود شد؛ بهینه‌سازی انجام نشد" : "آپلود و پردازش کامل شد"}
                />
                {isOptimizationFailed ? (
                  <p className="text-[10px] leading-4 text-amber-600">
                    فایل اصلی بدون تغییر حفظ شد و قابل استفاده است.
                  </p>
                ) : null}
              </div>
            ) : null}

            {item.stage === "error" ? (
              <div className="flex items-start justify-between gap-2">
                <StatusLine
                  icon={<CircleAlert className="size-3.5" />}
                  tone="red"
                  label={item.error ?? "آپلود فایل ناموفق بود."}
                />
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:bg-slate-200 hover:text-brand-navy"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  تلاش دوباره
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}

const TONE_CLASSES = {
  slate: "text-slate-500",
  navy: "text-brand-navy",
  amber: "text-amber-600",
  green: "text-emerald-600",
  red: "text-brand-red",
} as const;

function StatusLine({
  icon,
  tone,
  label,
}: {
  icon: React.ReactNode;
  tone: keyof typeof TONE_CLASSES;
  label: string;
}) {
  return (
    <p className={cn("flex items-start gap-1.5 text-[11px] font-bold leading-5", TONE_CLASSES[tone])}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="min-w-0 break-words">{label}</span>
    </p>
  );
}
