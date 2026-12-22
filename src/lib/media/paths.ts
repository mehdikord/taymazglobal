import "server-only";

import { unlink } from "node:fs/promises";
import path from "node:path";

/** ریشه فایل‌های آپلودی روی دیسک */
export function uploadRoot(): string {
  return path.join(process.cwd(), "uploads");
}

/** پوشه موقت فایل‌های در انتظار بهینه‌سازی (توسط روتر /uploads سرو نمی‌شود مگر به‌عنوان fallback) */
export function pendingUploadDir(): string {
  return path.join(uploadRoot(), ".tmp");
}

export function finalFilePath(storageId: string, ext: string): string {
  return path.join(uploadRoot(), `${storageId}.${ext}`);
}

export function pendingFilePath(storageId: string, ext: string): string {
  return path.join(pendingUploadDir(), `${storageId}.${ext}`);
}

export async function removeFileSafe(filePath: string | null | undefined): Promise<void> {
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch {
    // فایل ممکن است قبلاً حذف شده باشد؛ نادیده گرفته می‌شود.
  }
}
