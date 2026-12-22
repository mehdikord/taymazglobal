"use client";

import {
  CircleCheck,
  CircleAlert,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Folder,
  LoaderCircle,
  Ruler,
  Sparkles,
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type MediaDetailDialogProps = {
  item: MediaItemClient | null;
  onOpenChange: (open: boolean) => void;
  onCopy: (path: string) => void;
};

export function MediaDetailDialog({ item, onOpenChange, onCopy }: MediaDetailDialogProps) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={onOpenChange}>
      {item ? (
        <DialogContent
          closeLabel="بستن جزئیات"
          className="flex max-h-[min(92vh,56rem)] w-[min(calc(100%_-_1.5rem),58rem)] max-w-none flex-col gap-0 overflow-hidden p-0"
        >
          <DialogHeader className="border-b border-slate-100 px-5 py-4">
            <DialogTitle className="truncate pe-2 text-base sm:text-lg" dir="auto">
              {item.name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              جزئیات فایل رسانه و وضعیت بهینه‌سازی
            </DialogDescription>
          </DialogHeader>

          <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div className="flex items-center justify-center bg-slate-950/95 p-3 md:min-h-[24rem]">
              {item.type === "image" ? (
                <DetailImage path={item.path} name={item.name} />
              ) : item.type === "video" ? (
                <video
                  key={item.path}
                  src={item.path}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-[58vh] w-full rounded-xl bg-black object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/95 px-8 py-10 text-center">
                  <span className="grid size-16 place-items-center rounded-2xl bg-red-50 text-brand-red">
                    <FileText className="size-8" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-slate-800">فایل PDF</p>
                    <p className="mt-1 text-xs text-slate-500">
                      برای مشاهده یا دانلود، فایل را در تب جدید باز کنید.
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <a href={item.path} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-4" aria-hidden="true" />
                      باز کردن فایل
                    </a>
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-navy-soft px-2.5 py-1 text-[11px] font-bold text-brand-navy">
                  {MEDIA_TYPE_LABELS[item.type] ?? item.type}
                </span>
                <OptimizationBadge item={item} />
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <DetailRow
                  label="حجم فعلی"
                  value={
                    <span dir="ltr" className="inline-block">
                      {formatBytes(item.sizeBytes)}
                    </span>
                  }
                />
                {item.originalSizeBytes && item.originalSizeBytes !== item.sizeBytes ? (
                  <DetailRow
                    label="حجم اصلی"
                    value={
                      <span className="inline-flex items-center gap-1.5">
                        <span dir="ltr">{formatBytes(item.originalSizeBytes)}</span>
                        {savingsPercent(item.originalSizeBytes, item.sizeBytes) > 0 ? (
                          <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">
                            ٪−{formatNumberFa(savingsPercent(item.originalSizeBytes, item.sizeBytes))}
                          </span>
                        ) : null}
                      </span>
                    }
                  />
                ) : null}
                {item.width && item.height ? (
                  <DetailRow
                    label="ابعاد"
                    value={
                      <span className="inline-flex items-center gap-1" dir="ltr">
                        <Ruler className="size-3.5 text-slate-400" aria-hidden="true" />
                        {formatNumberFa(item.width)}×{formatNumberFa(item.height)}
                      </span>
                    }
                  />
                ) : null}
                <DetailRow label="فرمت فایل" value={item.mimeType} mono />
                <DetailRow
                  label="پوشه"
                  value={
                    <span className="inline-flex items-center gap-1">
                      <Folder className="size-3.5 text-slate-400" aria-hidden="true" />
                      {item.folderName ?? "بدون پوشه"}
                    </span>
                  }
                />
                <DetailRow label="تاریخ آپلود" value={formatUploadDate(item.createdAt)} />
              </dl>

              <div>
                <p className="mb-1.5 text-[11px] font-extrabold text-slate-500">آدرس فایل</p>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pe-1.5 ps-3">
                  <code className="min-w-0 flex-1 truncate text-[11px] text-slate-600" dir="ltr">
                    {item.path}
                  </code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 shrink-0 px-2 text-[11px]"
                    onClick={() => onCopy(item.path)}
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                    کپی
                  </Button>
                </div>
                <p className="mt-1.5 text-[10px] leading-5 text-slate-400">
                  این آدرس پایدار است و پس از بهینه‌سازی نیز تغییر نمی‌کند.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <Button asChild variant="outline" size="sm">
              <a href={item.path} download={item.name} target="_blank" rel="noreferrer">
                <Download className="size-4" aria-hidden="true" />
                دانلود فایل
              </a>
            </Button>
            <Button type="button" size="sm" onClick={() => onOpenChange(false)}>
              بستن
            </Button>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function DetailImage({ path, name }: { path: string; name: string }) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  if (failedPath === path) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-xl bg-slate-900 text-slate-400">
        <FileText className="size-10" aria-hidden="true" />
        <p className="text-xs font-bold">فایل تصویر در دسترس نیست</p>
      </div>
    );
  }
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
      <Image
        src={path}
        alt={name}
        fill
        unoptimized
        sizes="(max-width: 768px) 90vw, 620px"
        className="object-contain"
        onError={() => setFailedPath(path)}
      />
    </div>
  );
}

function OptimizationBadge({ item }: { item: MediaItemClient }) {
  if (item.optimizationStatus === "pending" || item.optimizationStatus === "processing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
        <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
        در حال بهینه‌سازی…
      </span>
    );
  }
  if (item.optimizationStatus === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-brand-red">
        <CircleAlert className="size-3.5" aria-hidden="true" />
        بهینه‌سازی ناموفق — فایل اصلی حفظ شد
      </span>
    );
  }
  if (item.type === "image") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
        <Sparkles className="size-3.5" aria-hidden="true" />
        بهینه‌شده (WebP)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
      <CircleCheck className="size-3.5" aria-hidden="true" />
      آماده استفاده
    </span>
  );
}

function DetailRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-bold text-slate-400">{label}</dt>
      <dd className={mono ? "mt-0.5 truncate font-mono text-[11px] text-slate-700" : "mt-0.5 font-bold text-slate-700"}>
        {value}
      </dd>
    </div>
  );
}

function formatUploadDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(date);
  } catch {
    return date.toLocaleDateString("fa-IR");
  }
}
