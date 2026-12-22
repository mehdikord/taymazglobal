import "server-only";

import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";

import { prisma } from "@/lib/db/prisma";
import { slugify } from "@/lib/admin/helpers";
import {
  CONTENT_TYPES,
  DEFAULT_MEDIA_PAGE_SIZE,
  extensionForMime,
  normalizeMediaPage,
  normalizeMediaPageSize,
  type MediaOptimizationStatusValue,
  type MediaPageSize,
  type MediaTypeValue,
} from "@/lib/media/constants";
import { pendingUploadDir, uploadRoot } from "@/lib/media/paths";
import type { Prisma } from "@/generated/prisma/client";

export { CONTENT_TYPES };
export type { MediaTypeValue };

export type MediaAssetRow = {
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

export type MediaFolderRow = {
  id: string;
  name: string;
  slug: string;
  itemCount: number;
};

export type MediaCounts = {
  all: number;
  uncategorized: number;
};

export type MediaStats = {
  total: number;
  totalSizeBytes: number;
  counts: Record<MediaTypeValue, number>;
  optimizing: number;
};

export type MediaStatusRow = {
  id: string;
  type: MediaTypeValue;
  path: string;
  mimeType: string;
  sizeBytes: number;
  originalSizeBytes: number | null;
  width: number | null;
  height: number | null;
  optimizationStatus: MediaOptimizationStatusValue;
  optimizedAt: string | null;
};

export type MediaImportResult = {
  imported: number;
  skipped: number;
  existing: number;
};

export type MediaListParams = {
  q?: string;
  type?: string;
  types?: MediaTypeValue[];
  folderId?: string;
  page?: number;
  pageSize?: number;
};

export type MediaListResult = {
  rows: MediaAssetRow[];
  total: number;
  page: number;
  pageSize: MediaPageSize;
  totalPages: number;
};

/** ریشه فایل‌های آپلودی روی دیسک */
export const UPLOAD_ROOT = uploadRoot;

const MAX_BIGINT_ID = BigInt("9223372036854775807");
const ZERO_BIGINT = BigInt(0);

function parseId(value: string | null | undefined): bigint | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^\d{1,19}$/.test(trimmed)) return null;
  const parsed = BigInt(trimmed);
  return parsed > ZERO_BIGINT && parsed <= MAX_BIGINT_ID ? parsed : null;
}

function typeFromExt(ext: string): MediaTypeValue {
  if (["jpg", "jpeg", "png", "webp", "avif", "gif"].includes(ext)) return "image";
  if (["mp4", "webm"].includes(ext)) return "video";
  if (ext === "pdf") return "pdf";
  return "other";
}

const MEDIA_ITEM_INCLUDE = {
  folder: { select: { id: true, name: true } },
} satisfies Prisma.MediaItemInclude;

type MediaItemWithFolder = Prisma.MediaItemGetPayload<{ include: typeof MEDIA_ITEM_INCLUDE }>;

function toMediaAssetRow(item: MediaItemWithFolder): MediaAssetRow {
  return {
    id: String(item.id),
    type: item.type,
    name: item.originalName,
    path: item.path,
    mimeType: item.mimeType,
    sizeBytes: item.sizeBytes,
    originalSizeBytes: item.originalSizeBytes,
    width: item.width,
    height: item.height,
    optimizationStatus: item.optimizationStatus,
    optimizedAt: item.optimizedAt?.toISOString() ?? null,
    folderId: item.folderId != null ? String(item.folderId) : null,
    folderName: item.folder?.name ?? null,
    createdAt: item.createdAt?.toISOString() ?? null,
  };
}

const VALID_MEDIA_TYPES: readonly MediaTypeValue[] = ["image", "video", "pdf", "other"];

function buildTypeWhere(type?: string, types?: MediaTypeValue[]): Prisma.MediaItemWhereInput {
  if (type === "image" || type === "video" || type === "pdf" || type === "other") {
    return { type };
  }
  const validTypes = (types ?? []).filter((value): value is MediaTypeValue =>
    VALID_MEDIA_TYPES.includes(value),
  );
  if (validTypes.length > 0) {
    return { type: { in: validTypes } };
  }
  return {};
}

/**
 * فیلتر پوشه را به شرط Prisma تبدیل می‌کند.
 * اگر شناسه پوشه نامعتبر باشد، null برمی‌گرداند تا لیست خالی برگردانده شود.
 */
function buildFolderWhere(folderId?: string): Prisma.MediaItemWhereInput | null {
  const raw = folderId?.trim();
  if (!raw || raw === "all") return {};
  if (raw === "uncategorized") return { folderId: null };
  const parsed = parseId(raw);
  return parsed === null ? null : { folderId: parsed };
}

export async function listMediaAdmin(params: MediaListParams = {}): Promise<MediaListResult> {
  const pageSize = normalizeMediaPageSize(params.pageSize);
  const q = params.q?.trim().slice(0, 120);
  const folderWhere = buildFolderWhere(params.folderId);

  if (folderWhere === null) {
    return { rows: [], total: 0, page: 1, pageSize, totalPages: 1 };
  }

  const where: Prisma.MediaItemWhereInput = {
    AND: [q ? { originalName: { contains: q } } : {}, buildTypeWhere(params.type, params.types), folderWhere],
  };

  const total = await prisma.mediaItem.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(normalizeMediaPage(params.page), totalPages);

  const items = await prisma.mediaItem.findMany({
    where,
    include: MEDIA_ITEM_INCLUDE,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return {
    rows: items.map(toMediaAssetRow),
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getMediaCountsAdmin(): Promise<MediaCounts> {
  const [all, uncategorized] = await Promise.all([
    prisma.mediaItem.count(),
    prisma.mediaItem.count({ where: { folderId: null } }),
  ]);
  return { all, uncategorized };
}

export async function getMediaStatsAdmin(): Promise<MediaStats> {
  const [total, sizeAggregate, grouped, optimizing] = await Promise.all([
    prisma.mediaItem.count(),
    prisma.mediaItem.aggregate({ _sum: { sizeBytes: true } }),
    prisma.mediaItem.groupBy({ by: ["type"], _count: { _all: true } }),
    prisma.mediaItem.count({
      where: { optimizationStatus: { in: ["pending", "processing"] } },
    }),
  ]);

  const counts: Record<MediaTypeValue, number> = { image: 0, video: 0, pdf: 0, other: 0 };
  for (const entry of grouped) {
    counts[entry.type] = entry._count._all;
  }

  return {
    total,
    totalSizeBytes: sizeAggregate._sum.sizeBytes ?? 0,
    counts,
    optimizing,
  };
}

export async function getMediaStatusesAdmin(ids: string[]): Promise<MediaStatusRow[]> {
  const uniqueIds = Array.from(new Set(ids.map((id) => parseId(id)).filter((id): id is bigint => id !== null)));
  if (uniqueIds.length === 0) return [];

  const items = await prisma.mediaItem.findMany({
    where: { id: { in: uniqueIds } },
    select: {
      id: true,
      type: true,
      path: true,
      mimeType: true,
      sizeBytes: true,
      originalSizeBytes: true,
      width: true,
      height: true,
      optimizationStatus: true,
      optimizedAt: true,
    },
  });

  return items.map((item) => ({
    id: String(item.id),
    type: item.type,
    path: item.path,
    mimeType: item.mimeType,
    sizeBytes: item.sizeBytes,
    originalSizeBytes: item.originalSizeBytes,
    width: item.width,
    height: item.height,
    optimizationStatus: item.optimizationStatus,
    optimizedAt: item.optimizedAt?.toISOString() ?? null,
  }));
}

export async function listMediaFoldersAdmin(): Promise<MediaFolderRow[]> {
  const folders = await prisma.mediaFolder.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { items: true } } },
  });
  return folders.map((folder) => ({
    id: String(folder.id),
    name: folder.name,
    slug: folder.slug,
    itemCount: folder._count.items,
  }));
}

export async function createMediaFolderAdmin(name: string): Promise<MediaFolderRow | null> {
  const clean = name.trim();
  if (!clean) return null;
  const baseSlug = slugify(clean) || "folder";
  let slug = baseSlug;
  let counter = 1;
  while (await prisma.mediaFolder.findUnique({ where: { slug } })) {
    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }
  const now = new Date();
  const folder = await prisma.mediaFolder.create({
    data: { name: clean.slice(0, 255), slug, createdAt: now, updatedAt: now },
  });
  return { id: String(folder.id), name: folder.name, slug: folder.slug, itemCount: 0 };
}

export async function renameMediaFolderAdmin(id: string, name: string): Promise<boolean> {
  const folderId = parseId(id);
  const clean = name.trim();
  if (folderId === null || !clean) return false;
  const existing = await prisma.mediaFolder.findUnique({ where: { id: folderId } });
  if (!existing) return false;
  const baseSlug = slugify(clean) || "folder";
  let slug = baseSlug;
  let counter = 1;
  while (await prisma.mediaFolder.findFirst({ where: { slug, id: { not: folderId } } })) {
    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }
  await prisma.mediaFolder.update({
    where: { id: folderId },
    data: { name: clean.slice(0, 255), slug, updatedAt: new Date() },
  });
  return true;
}

export async function deleteMediaFolderAdmin(id: string): Promise<boolean> {
  const folderId = parseId(id);
  if (folderId === null) return false;
  const existing = await prisma.mediaFolder.findUnique({ where: { id: folderId } });
  if (!existing) return false;
  // Items move to "uncategorized" (SetNull) instead of being deleted.
  await prisma.mediaFolder.delete({ where: { id: folderId } });
  return true;
}

export async function countMediaUsage(pathValue: string): Promise<{
  total: number;
  usages: Array<{ source: string; count: number }>;
}> {
  const [products, portfolio, team] = await Promise.all([
    prisma.productMedia.count({ where: { path: pathValue } }),
    prisma.portfolioGalleryItem.count({ where: { path: pathValue } }),
    prisma.teamMember.count({ where: { imagePath: pathValue } }),
  ]);
  const usages: Array<{ source: string; count: number }> = [];
  if (products) usages.push({ source: "محصولات", count: products });
  if (portfolio) usages.push({ source: "نمونه‌کارها", count: portfolio });
  if (team) usages.push({ source: "اعضای تیم", count: team });
  return { total: products + portfolio + team, usages };
}

const SERVEABLE_STORAGE_ID = /^[a-zA-Z0-9_-]+$/;

function storageIdFromPublicPath(publicPath: string): string | null {
  if (!publicPath.startsWith("/uploads/")) return null;
  const base = publicPath.slice("/uploads/".length).split("/").pop() ?? "";
  if (!base) return null;
  const dotIndex = base.indexOf(".");
  const stem = dotIndex > 0 ? base.slice(0, dotIndex) : base;
  return SERVEABLE_STORAGE_ID.test(stem) ? stem : null;
}

/**
 * حذف تمام نسخه‌های فیزیکی یک رسانه (فایل نهایی وب‌پی/اصلی، فایل موقت و نسخه‌های قدیمی با پسوند).
 */
async function removeStoredMediaFiles(publicPath: string): Promise<void> {
  if (!publicPath.startsWith("/uploads/")) return;
  const root = uploadRoot();
  const pending = pendingUploadDir();

  // حذف مستقیم مسیر قدیمی (در صورت وجود و داخل ریشه ماندن)
  const directRelative = publicPath.slice("/uploads/".length);
  if (directRelative && !directRelative.includes("..") && !directRelative.includes("\\")) {
    const directPath = path.join(root, ...directRelative.split("/"));
    if (directPath.startsWith(root + path.sep)) {
      await unlink(directPath).catch(() => undefined);
    }
  }

  const storageId = storageIdFromPublicPath(publicPath);
  if (!storageId) return;
  const prefix = `${storageId}.`;

  for (const dir of [root, pending]) {
    let entries: string[];
    try {
      entries = await readdir(dir);
    } catch {
      continue;
    }
    await Promise.all(
      entries
        .filter((name) => name.startsWith(prefix))
        .map((name) => unlink(path.join(dir, name)).catch(() => undefined)),
    );
  }
}

export async function deleteMediaItemAdmin(
  id: string,
  options: { force?: boolean } = {},
): Promise<{ ok: boolean; code?: string; usage?: number; usedIn?: string[] }> {
  const mediaId = parseId(id);
  if (mediaId === null) return { ok: false, code: "not_found" };

  const item = await prisma.mediaItem.findUnique({ where: { id: mediaId } });
  if (!item) return { ok: false, code: "not_found" };

  const usageDetails = await countMediaUsage(item.path);
  if (usageDetails.total > 0 && !options.force) {
    return {
      ok: false,
      code: "in_use",
      usage: usageDetails.total,
      usedIn: usageDetails.usages.map((u) => u.source),
    };
  }

  await prisma.mediaItem.delete({ where: { id: mediaId } });
  await removeStoredMediaFiles(item.path);

  return { ok: true };
}

export type CreateUploadedMediaInput = {
  storageId: string;
  originalName: string;
  mimeType: string;
  fileType: MediaTypeValue;
  sizeBytes: number;
  folderId?: string | null;
  uploadedById?: string | null;
  altText?: string | null;
};

function sanitizeOriginalName(name: string, fallbackExt: string): string {
  const base = name.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (base || `media.${fallbackExt}`).slice(0, 255);
}

/**
 * ثبت رکورد رسانه پس از آپلود موفق فایل در پوشه موقت.
 * مسیر عمومی پایدار و بدون پسوند است (`/uploads/{storageId}`) تا تبدیل پس‌زمینه به WebP نیازی به تغییر ارجاع‌ها نداشته باشد.
 */
export async function createMediaItemFromUpload(input: CreateUploadedMediaInput): Promise<MediaAssetRow> {
  if (!SERVEABLE_STORAGE_ID.test(input.storageId)) {
    throw new Error("invalid_storage_id");
  }
  const ext = extensionForMime(input.mimeType) ?? "bin";
  const now = new Date();

  let folderId: bigint | null = null;
  const requestedFolderId = parseId(input.folderId);
  if (requestedFolderId !== null) {
    const folder = await prisma.mediaFolder.findUnique({
      where: { id: requestedFolderId },
      select: { id: true },
    });
    folderId = folder?.id ?? null;
  }
  const uploadedById = parseId(input.uploadedById);
  const altText = input.altText?.trim().slice(0, 255) || null;
  const isImage = input.fileType === "image";

  const item = await prisma.mediaItem.create({
    data: {
      type: input.fileType,
      originalName: sanitizeOriginalName(input.originalName, ext),
      filename: `${input.storageId}.${ext}`,
      path: `/uploads/${input.storageId}`,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      originalSizeBytes: input.sizeBytes,
      optimizationStatus: isImage ? "pending" : "ready",
      altText,
      folderId,
      uploadedById,
      createdAt: now,
      updatedAt: now,
    },
    include: MEDIA_ITEM_INCLUDE,
  });

  return toMediaAssetRow(item);
}

async function walkDir(dir: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  let results: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue; // پوشه/فایل‌های مخفی مانند .tmp
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(await walkDir(full));
    else if (entry.isFile() && !entry.name.endsWith(".part")) results.push(full);
  }
  return results;
}

function storageKeyOfFile(fileName: string): string {
  const dotIndex = fileName.indexOf(".");
  return dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
}

export async function importUploadedFilesAdmin(): Promise<MediaImportResult> {
  const root = uploadRoot();
  const existingItems = await prisma.mediaItem.findMany({ select: { path: true, filename: true } });
  const existingPaths = new Set(existingItems.map((item) => item.path));
  const existingStorageIds = new Set<string>();
  for (const item of existingItems) {
    const fromPath = storageIdFromPublicPath(item.path);
    if (fromPath) existingStorageIds.add(fromPath);
    const fromFilename = storageKeyOfFile(item.filename);
    if (fromFilename) existingStorageIds.add(fromFilename);
  }

  const allFiles = await walkDir(root);
  let imported = 0;
  let skipped = 0;

  for (const filePath of allFiles) {
    const relative = path.relative(root, filePath).split(path.sep).join("/");
    const url = `/uploads/${relative}`;
    const fileName = path.basename(filePath);
    const storageKey = storageKeyOfFile(fileName);

    if (existingPaths.has(url) || existingStorageIds.has(storageKey)) {
      skipped += 1;
      continue;
    }

    const ext = path.extname(filePath).slice(1).toLowerCase();
    const fileType = typeFromExt(ext);
    if (fileType === "other") {
      skipped += 1;
      continue;
    }

    try {
      const info = await stat(filePath);
      const now = new Date();
      const created = await prisma.mediaItem.create({
        data: {
          type: fileType,
          originalName: fileName.slice(0, 255),
          filename: fileName,
          path: url,
          mimeType: CONTENT_TYPES[ext] ?? "application/octet-stream",
          sizeBytes: info.size,
          originalSizeBytes: info.size,
          optimizationStatus: "ready",
          altText: null,
          folderId: null,
          uploadedById: null,
          createdAt: now,
          updatedAt: now,
        },
      });
      existingStorageIds.add(storageKeyOfFile(created.filename));
      imported += 1;
    } catch {
      skipped += 1;
    }
  }

  return { imported, skipped, existing: existingItems.length };
}

export { DEFAULT_MEDIA_PAGE_SIZE };
