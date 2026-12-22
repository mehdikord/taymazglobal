import { rename, rm } from "node:fs/promises";

import { after, NextResponse, type NextRequest } from "next/server";

import { getCurrentAdminProfile } from "@/lib/admin/session";
import { extensionForMime } from "@/lib/media/constants";
import { enqueueMediaOptimization, resumePendingMediaJobs } from "@/lib/media/image-processor";
import { MediaUploadError } from "@/lib/media/errors";
import { finalFilePath } from "@/lib/media/paths";
import { parseMediaUploadRequest } from "@/lib/media/upload-parser";
import { matchesUploadedFileSignature } from "@/lib/media/validation";
import { createMediaItemFromUpload } from "@/lib/repositories/media.admin";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdminProfile();
  if (!admin) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  let parsed;
  try {
    parsed = await parseMediaUploadRequest(req);
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return NextResponse.json({ ok: false, error: { message: error.message } }, { status: error.status });
    }
    console.error("[media] failed to parse upload request:", error);
    return NextResponse.json({ ok: false, error: { message: "آپلود فایل ناموفق بود." } }, { status: 500 });
  }

  let storedFinalPath: string | null = null;

  try {
    const validSignature = await matchesUploadedFileSignature(parsed.tempPath, parsed.mimeType, parsed.fileType);
    if (!validSignature) {
      await rm(parsed.tempPath, { force: true }).catch(() => undefined);
      return NextResponse.json(
        { ok: false, error: { message: "محتوای فایل با فرمت اعلام‌شده هم‌خوانی ندارد." } },
        { status: 415 },
      );
    }

    const needsOptimization = parsed.fileType === "image";
    if (!needsOptimization) {
      // تصاویر تا پایان تبدیل پس‌زمینه در پوشه موقت می‌مانند؛ سایر فایل‌ها بلافاصله به مسیر نهایی منتقل می‌شوند.
      const ext = extensionForMime(parsed.mimeType);
      if (!ext) {
        throw new Error("unsupported_extension");
      }
      storedFinalPath = finalFilePath(parsed.storageId, ext);
      await rename(parsed.tempPath, storedFinalPath);
    }

    const record = await createMediaItemFromUpload({
      storageId: parsed.storageId,
      originalName: parsed.originalName,
      mimeType: parsed.mimeType,
      fileType: parsed.fileType,
      sizeBytes: parsed.sizeBytes,
      folderId: parsed.folderId,
      uploadedById: String(admin.id),
      altText: parsed.altText,
    });

    if (record.type === "image" && (record.optimizationStatus === "pending" || record.optimizationStatus === "processing")) {
      // پردازش تصویر پس از ارسال پاسخ و در پس‌زمینه انجام می‌شود تا کاربر منتظر نماند.
      after(async () => {
        await enqueueMediaOptimization(record.id);
      });
    }
    after(async () => {
      await resumePendingMediaJobs();
    });

    return NextResponse.json({ ok: true, data: { url: record.path, media: record } });
  } catch (error) {
    await rm(parsed.tempPath, { force: true }).catch(() => undefined);
    if (storedFinalPath) {
      await rm(storedFinalPath, { force: true }).catch(() => undefined);
    }
    console.error("[media] failed to store uploaded file:", error);
    return NextResponse.json({ ok: false, error: { message: "ذخیره فایل ناموفق بود." } }, { status: 500 });
  }
}
