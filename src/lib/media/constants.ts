export const MEDIA_PAGE_SIZES = [10, 30, 60, 100] as const;
export type MediaPageSize = (typeof MEDIA_PAGE_SIZES)[number];
export const DEFAULT_MEDIA_PAGE_SIZE: MediaPageSize = 30;

export type MediaTypeValue = "image" | "video" | "pdf" | "other";
export type MediaOptimizationStatusValue = "pending" | "processing" | "ready" | "failed";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024; // 20MB
export const MAX_VIDEO_SIZE_BYTES = 150 * 1024 * 1024; // 150MB

export const IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export const VIDEO_MIME_EXTENSIONS: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export const PDF_MIME_EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
};

export const MIME_TO_EXTENSION: Record<string, string> = {
  ...IMAGE_MIME_EXTENSIONS,
  ...VIDEO_MIME_EXTENSIONS,
  ...PDF_MIME_EXTENSIONS,
};

export const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  mp4: "video/mp4",
  webm: "video/webm",
  pdf: "application/pdf",
};

/** ترتیب جست‌وجوی پسوند فایل برای مسیرهای پایدار بدون پسوند (/uploads/{id}). */
export const SERVE_EXTENSION_ORDER = ["webp", "jpg", "jpeg", "png", "avif", "gif", "mp4", "webm", "pdf"] as const;

export const MAX_UPLOAD_CONCURRENCY = 3;

export const UPLOAD_ACCEPT = Object.keys(MIME_TO_EXTENSION).join(",");

/** مقدار accept برای input فایل بر اساس نوع‌های مجاز. */
export function acceptForMediaTypes(types?: readonly MediaTypeValue[]): string {
  if (!types || types.length === 0) return UPLOAD_ACCEPT;
  return Object.keys(MIME_TO_EXTENSION)
    .filter((mime) => {
      const type = fileTypeForMime(mime);
      return type !== null && types.includes(type);
    })
    .join(",");
}

export function normalizeMediaPageSize(value: unknown): MediaPageSize {
  const parsed = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return (MEDIA_PAGE_SIZES as readonly number[]).includes(parsed)
    ? (parsed as MediaPageSize)
    : DEFAULT_MEDIA_PAGE_SIZE;
}

export function normalizeMediaPage(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 100_000) : 1;
}

export function fileTypeForMime(mime: string): MediaTypeValue | null {
  if (mime in IMAGE_MIME_EXTENSIONS) return "image";
  if (mime in VIDEO_MIME_EXTENSIONS) return "video";
  if (mime in PDF_MIME_EXTENSIONS) return "pdf";
  return null;
}

export function extensionForMime(mime: string): string | null {
  return MIME_TO_EXTENSION[mime] ?? null;
}

export function maxSizeForType(type: MediaTypeValue): number {
  if (type === "video") return MAX_VIDEO_SIZE_BYTES;
  if (type === "pdf") return MAX_PDF_SIZE_BYTES;
  return MAX_IMAGE_SIZE_BYTES;
}

export function maxSizeLabelFa(type: MediaTypeValue): string {
  if (type === "video") return "۱۵۰ مگابایت";
  if (type === "pdf") return "۲۰ مگابایت";
  return "۵ مگابایت";
}
