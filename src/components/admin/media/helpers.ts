import {
  DEFAULT_MEDIA_PAGE_SIZE,
  type MediaOptimizationStatusValue,
  type MediaPageSize,
  type MediaTypeValue,
} from "@/lib/media/constants";

export type { MediaOptimizationStatusValue, MediaPageSize, MediaTypeValue };

export type MediaItemClient = {
  id: string;
  type: MediaTypeValue;
  name: string;
  path: string;
  mimeType: string;
  sizeBytes: number;
  originalSizeBytes: number | null;
  width: number | null;
  height: number | null;
  optimizationStatus: MediaOptimizationStatusValue;
  optimizedAt: string | null;
  folderId: string | null;
  folderName: string | null;
  createdAt: string | null;
};

export type MediaFolderClient = {
  id: string;
  name: string;
  slug: string;
  itemCount: number;
};

export type MediaCountsClient = {
  all: number;
  uncategorized: number;
};

export type MediaStatsClient = {
  total: number;
  totalSizeBytes: number;
  counts: Record<MediaTypeValue, number>;
  optimizing: number;
};

export type MediaLibraryData = {
  items: MediaItemClient[];
  total: number;
  page: number;
  pageSize: MediaPageSize;
  totalPages: number;
  folders: MediaFolderClient[];
  counts: MediaCountsClient;
  stats: MediaStatsClient;
};

export type MediaLibraryResponse = {
  ok: boolean;
  data?: MediaLibraryData;
  error?: { message?: string };
};

export type MediaStatusClient = Pick<
  MediaItemClient,
  | "id"
  | "type"
  | "path"
  | "mimeType"
  | "sizeBytes"
  | "originalSizeBytes"
  | "width"
  | "height"
  | "optimizationStatus"
  | "optimizedAt"
>;

export type MediaStatusResponse = {
  ok: boolean;
  data?: { items: MediaStatusClient[] };
  error?: { message?: string };
};

export const MEDIA_TYPE_LABELS: Record<MediaTypeValue, string> = {
  image: "تصویر",
  video: "ویدیو",
  pdf: "PDF",
  other: "سایر",
};

export const MEDIA_TYPE_OPTIONS: Array<{ value: "" | MediaTypeValue; label: string }> = [
  { value: "", label: "همه انواع" },
  { value: "image", label: "تصویر" },
  { value: "video", label: "ویدیو" },
  { value: "pdf", label: "PDF" },
];

const numberFormatter = new Intl.NumberFormat("fa-IR");

export function formatNumberFa(value: number): string {
  return numberFormatter.format(value);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value >= 100 || unit === 0 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${units[unit]}`;
}

export function savingsPercent(originalSizeBytes: number | null, sizeBytes: number): number {
  if (!originalSizeBytes || originalSizeBytes <= 0 || sizeBytes <= 0) return 0;
  if (sizeBytes >= originalSizeBytes) return 0;
  return Math.round(((originalSizeBytes - sizeBytes) / originalSizeBytes) * 100);
}

export function buildMediaQuery(params: {
  q?: string;
  type?: string;
  types?: readonly string[];
  folderId?: string;
  page?: number;
  pageSize?: number;
}): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.types && params.types.length > 0) search.set("types", params.types.join(","));
  else if (params.type) search.set("type", params.type);
  if (params.folderId) search.set("folderId", params.folderId);
  search.set("page", String(params.page ?? 1));
  search.set("pageSize", String(params.pageSize ?? DEFAULT_MEDIA_PAGE_SIZE));
  return search.toString();
}

export async function fetchMediaLibrary(query: string): Promise<MediaLibraryResponse> {
  try {
    const response = await fetch(`/admins/api/media?${query}`, { cache: "no-store" });
    const result = (await response.json()) as MediaLibraryResponse;
    if (!response.ok && result.ok) {
      return { ok: false, error: { message: "خطا در دریافت رسانه." } };
    }
    return result;
  } catch {
    return { ok: false, error: { message: "خطا در ارتباط با سرور." } };
  }
}

export async function fetchMediaStatuses(ids: string[]): Promise<MediaStatusResponse> {
  if (ids.length === 0) return { ok: true, data: { items: [] } };
  try {
    const search = new URLSearchParams({ ids: ids.join(",") });
    const response = await fetch(`/admins/api/media/status?${search.toString()}`, { cache: "no-store" });
    const result = (await response.json()) as MediaStatusResponse;
    if (!response.ok && result.ok) {
      return { ok: false, error: { message: "خطا در دریافت وضعیت رسانه." } };
    }
    return result;
  } catch {
    return { ok: false, error: { message: "خطا در ارتباط با سرور." } };
  }
}
