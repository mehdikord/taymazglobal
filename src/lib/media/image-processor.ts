import "server-only";

import { copyFile, mkdir, readdir, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { prisma } from "@/lib/db/prisma";
import { CONTENT_TYPES, extensionForMime } from "@/lib/media/constants";
import {
  finalFilePath,
  pendingFilePath,
  pendingUploadDir,
  removeFileSafe,
  uploadRoot,
} from "@/lib/media/paths";

const MAX_CONCURRENT_OPTIMIZATIONS = 2;
const HIGH_QUALITY = 86;
const FALLBACK_QUALITY = 80;
const HIGH_EFFORT = 6;
const ANIMATED_EFFORT = 4;

const SOURCE_IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "avif", "gif"]);

type SourceImage = {
  path: string;
  ext: string;
  mimeType: string;
  isTemp: boolean;
  sizeBytes: number;
};

const queue: string[] = [];
const jobPromises = new Map<string, Promise<void>>();
const jobResolvers = new Map<string, () => void>();
let activeJobs = 0;
let recoveryPromise: Promise<void> | null = null;

function storageIdFromPublicPath(publicPath: string): string | null {
  if (!publicPath.startsWith("/uploads/")) return null;
  const relative = publicPath.slice("/uploads/".length);
  if (!relative || relative.includes("/") || relative.includes("\\") || relative.includes("..")) return null;
  const dotIndex = relative.lastIndexOf(".");
  return dotIndex > 0 ? relative.slice(0, dotIndex) : relative;
}

async function markFailed(id: bigint): Promise<void> {
  await prisma.mediaItem
    .updateMany({ where: { id }, data: { optimizationStatus: "failed", updatedAt: new Date() } })
    .catch(() => undefined);
}

async function locateSourceImage(storageId: string, preferredMimeType: string): Promise<SourceImage | null> {
  const preferredExt = extensionForMime(preferredMimeType);

  const scanDir = async (dir: string, isTemp: boolean): Promise<SourceImage | null> => {
    let entries: string[];
    try {
      entries = await readdir(dir);
    } catch {
      return null;
    }

    const matches = entries
      .map((name) => {
        if (!name.startsWith(`${storageId}.`)) return null;
        const ext = name.slice(storageId.length + 1).toLowerCase();
        if (!/^[a-z0-9]+$/.test(ext) || !SOURCE_IMAGE_EXTENSIONS.has(ext)) return null;
        return { name, ext };
      })
      .filter((entry): entry is { name: string; ext: string } => entry !== null)
      .sort((a, b) => {
        const aPreferred = a.ext === preferredExt ? 0 : 1;
        const bPreferred = b.ext === preferredExt ? 0 : 1;
        if (aPreferred !== bPreferred) return aPreferred - bPreferred;
        const aWebp = a.ext === "webp" ? 1 : 0;
        const bWebp = b.ext === "webp" ? 1 : 0;
        return aWebp - bWebp;
      });

    for (const match of matches) {
      const filePath = path.join(dir, match.name);
      try {
        const info = await stat(filePath);
        if (info.isFile() && info.size > 0) {
          return {
            path: filePath,
            ext: match.ext,
            mimeType: CONTENT_TYPES[match.ext] ?? "application/octet-stream",
            isTemp,
            sizeBytes: info.size,
          };
        }
      } catch {
        // فایل بین لیست‌کردن و آمارگیری حذف شده است؛ ادامه می‌دهیم.
      }
    }
    return null;
  };

  return (await scanDir(pendingUploadDir(), true)) ?? (await scanDir(uploadRoot(), false));
}

async function processMediaItem(mediaId: string): Promise<void> {
  let id: bigint;
  try {
    id = BigInt(mediaId);
  } catch {
    return;
  }

  const item = await prisma.mediaItem.findUnique({ where: { id } });
  if (!item || item.type !== "image") return;
  if (item.optimizationStatus === "ready" || item.optimizationStatus === "failed") return;

  const storageId = storageIdFromPublicPath(item.path);
  if (!storageId) {
    await markFailed(id);
    return;
  }

  const source = await locateSourceImage(storageId, item.mimeType);
  if (!source) {
    await markFailed(id);
    return;
  }

  const claimed = await prisma.mediaItem.updateMany({
    where: { id, optimizationStatus: { in: ["pending", "processing"] } },
    data: { optimizationStatus: "processing", updatedAt: new Date() },
  });
  if (claimed.count === 0) return;

  const finalWebpPath = finalFilePath(storageId, "webp");
  const partPath = pendingFilePath(storageId, "webp.part");
  let writtenFinal: string | null = null;
  let committed = false;

  try {
    const meta = await sharp(source.path, { animated: true, failOn: "none" }).metadata();
    if (!meta.width || !meta.height) {
      throw new Error("invalid_image_dimensions");
    }

    const pages = meta.pages ?? 1;
    const isAnimated = pages > 1;

    const encode = async (quality: number) => {
      let pipeline = sharp(source.path, { animated: isAnimated, failOn: "none" });
      if (!isAnimated) {
        pipeline = pipeline.rotate();
      }
      return pipeline
        .webp({
          quality,
          effort: isAnimated ? ANIMATED_EFFORT : HIGH_EFFORT,
          smartSubsample: true,
          alphaQuality: 100,
        })
        .toBuffer({ resolveWithObject: true });
    };

    const high = await encode(HIGH_QUALITY);
    let chosen = high;
    let keepOriginal = false;

    if (source.mimeType === "image/webp" && high.data.byteLength >= source.sizeBytes) {
      // فایل از قبل WebP بهینه است و تبدیل مجدد آن را بزرگ‌تر می‌کند؛ اصل فایل حفظ می‌شود.
      keepOriginal = true;
    } else if (high.data.byteLength >= source.sizeBytes) {
      // اگر خروجی با کیفیت ۸۶ از فایل اصلی بزرگ‌تر شد، یک بار با کیفیت ۸۰ تلاش می‌کنیم.
      const fallback = await encode(FALLBACK_QUALITY);
      if (fallback.data.byteLength < chosen.data.byteLength) {
        chosen = fallback;
      }
    }

    const finalWidth = isAnimated ? meta.width : chosen.info.width;
    const finalHeight = isAnimated
      ? (meta.pageHeight ?? meta.height)
      : chosen.info.height;

    let finalSizeBytes: number;
    if (keepOriginal) {
      finalSizeBytes = source.sizeBytes;
      if (path.resolve(source.path) !== path.resolve(finalWebpPath)) {
        await copyFile(source.path, finalWebpPath);
        writtenFinal = finalWebpPath;
      }
    } else {
      await mkdir(pendingUploadDir(), { recursive: true });
      await writeFile(partPath, chosen.data);
      await rename(partPath, finalWebpPath);
      writtenFinal = finalWebpPath;
      finalSizeBytes = chosen.data.byteLength;
    }

    const updated = await prisma.mediaItem.updateMany({
      where: { id },
      data: {
        optimizationStatus: "ready",
        filename: `${storageId}.webp`,
        mimeType: "image/webp",
        sizeBytes: finalSizeBytes,
        originalSizeBytes: item.originalSizeBytes ?? source.sizeBytes,
        width: finalWidth,
        height: finalHeight,
        optimizedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    committed = updated.count > 0;
    if (!committed) {
      // رکورد در حین پردازش حذف شده است؛ فایل تولیدشده را پاک می‌کنیم.
      await removeFileSafe(writtenFinal);
      return;
    }

    // حذف فایل اصلی موقت (یا فایل قدیمی با پسوند دیگر) پس از موفقیت
    if (path.resolve(source.path) !== path.resolve(finalWebpPath)) {
      await removeFileSafe(source.path);
    }
  } catch (error) {
    console.error(`[media] optimization failed for item ${mediaId}:`, error);
    await removeFileSafe(partPath);

    if (!committed) {
      await removeFileSafe(writtenFinal);
      if (source.isTemp) {
        // فایل اصلی را به مسیر نهایی با پسوند اصلی منتقل می‌کنیم تا مسیر پایدار همچنان در دسترس باشد.
        const fallbackPath = finalFilePath(storageId, source.ext);
        try {
          await rename(source.path, fallbackPath);
        } catch {
          // فایل ممکن است هم‌زمان حذف شده باشد.
        }
      }
      await markFailed(id);
    }
  }
}

function pumpQueue(): void {
  while (activeJobs < MAX_CONCURRENT_OPTIMIZATIONS && queue.length > 0) {
    const id = queue.shift();
    if (!id) break;
    if (!jobPromises.has(id)) continue;

    activeJobs += 1;
    void processMediaItem(id)
      .catch((error) => {
        console.error(`[media] unexpected optimization error for item ${id}:`, error);
      })
      .finally(() => {
        activeJobs -= 1;
        const resolve = jobResolvers.get(id);
        jobResolvers.delete(id);
        jobPromises.delete(id);
        resolve?.();
        pumpQueue();
      });
  }
}

/**
 * افزودن یک آیتم تصویری به صف بهینه‌سازی پس‌زمینه.
 * Promise برگشتی پس از پایان کار (موفق یا ناموفق) resolve می‌شود و هرگز reject نمی‌شود.
 */
export function enqueueMediaOptimization(mediaId: string): Promise<void> {
  const existing = jobPromises.get(mediaId);
  if (existing) return existing;

  let resolveJob: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    resolveJob = resolve;
  });
  jobPromises.set(mediaId, promise);
  jobResolvers.set(mediaId, resolveJob);
  queue.push(mediaId);
  pumpQueue();
  return promise;
}

/**
 * بازیابی کارهای ناتمام پس از ری‌استارت سرور (فقط یک بار در هر پروسه اجرا می‌شود).
 */
export function resumePendingMediaJobs(): Promise<void> {
  if (recoveryPromise) return recoveryPromise;

  recoveryPromise = (async () => {
    try {
      const pendingItems = await prisma.mediaItem.findMany({
        where: {
          type: "image",
          optimizationStatus: { in: ["pending", "processing"] },
        },
        select: { id: true },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: 200,
      });
      // فقط به صف اضافه می‌کنیم؛ منتظر پایان پردازش نمی‌مانیم تا بازیابی سریع باشد.
      for (const item of pendingItems) {
        void enqueueMediaOptimization(String(item.id));
      }
    } catch (error) {
      recoveryPromise = null;
      console.error("[media] failed to resume pending optimization jobs:", error);
    }
  })();

  return recoveryPromise;
}
