import "server-only";

import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import Busboy from "busboy";

import {
  MAX_VIDEO_SIZE_BYTES,
  extensionForMime,
  fileTypeForMime,
  maxSizeForType,
  maxSizeLabelFa,
  type MediaTypeValue,
} from "@/lib/media/constants";
import { MediaUploadError } from "@/lib/media/errors";
import { pendingUploadDir } from "@/lib/media/paths";

type NodeReadableInput = Parameters<typeof Readable.fromWeb>[0];

export type ParsedMediaUpload = {
  storageId: string;
  tempPath: string;
  originalName: string;
  mimeType: string;
  fileType: MediaTypeValue;
  sizeBytes: number;
  folderId: string | null;
  altText: string | null;
};

function sanitizeOriginalName(name: string | undefined, ext: string): string {
  const base = path
    .basename(typeof name === "string" ? name : "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  const safe = base && base !== "." && base !== ".." ? base : `media.${ext}`;
  return safe.slice(0, 255);
}

/**
 * پارس استریم multipart/form-data بدون بافرکردن کل فایل در حافظه.
 * فایل به‌صورت مستقیم در پوشه موقت (.tmp) با نام پایدار {storageId}.{ext} ذخیره می‌شود.
 */
export async function parseMediaUploadRequest(req: Request): Promise<ParsedMediaUpload> {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    throw new MediaUploadError("درخواست نامعتبر است.", 400);
  }
  if (!req.body) {
    throw new MediaUploadError("فایلی انتخاب نشده است.", 422);
  }
  const body = req.body;

  const storageId = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  await mkdir(pendingUploadDir(), { recursive: true });

  return new Promise<ParsedMediaUpload>((resolve, reject) => {
    let settled = false;
    let error: MediaUploadError | null = null;
    let writeStream: ReturnType<typeof createWriteStream> | null = null;
    let writeDone: Promise<void> | null = null;
    let tempPath: string | null = null;
    let parsed: ParsedMediaUpload | null = null;
    let folderId: string | null = null;
    let altText: string | null = null;

    let busboy: Busboy.Busboy;
    try {
      busboy = Busboy({
        headers: { "content-type": contentType },
        limits: {
          files: 1,
          fields: 12,
          fieldNameSize: 64,
          fieldSize: 4096,
          fileSize: MAX_VIDEO_SIZE_BYTES,
        },
      });
    } catch {
      reject(new MediaUploadError("درخواست نامعتبر است.", 400));
      return;
    }

    const requestStream = Readable.fromWeb(body as unknown as NodeReadableInput);

    const cleanupTemp = async () => {
      if (writeStream) {
        writeStream.destroy();
        writeStream = null;
      }
      const target = tempPath;
      tempPath = null;
      if (target) {
        await rm(target, { force: true }).catch(() => undefined);
      }
    };

    const finish = () => {
      if (settled) return;
      settled = true;
      void (async () => {
        if (writeDone) {
          try {
            await writeDone;
          } catch {
            if (!error) error = new MediaUploadError("ذخیره فایل ناموفق بود.", 500);
          }
        }
        if (error) {
          await cleanupTemp();
          reject(error);
          return;
        }
        if (!parsed || !tempPath) {
          await cleanupTemp();
          reject(new MediaUploadError("فایلی انتخاب نشده است.", 422));
          return;
        }
        if (parsed.sizeBytes <= 0) {
          await cleanupTemp();
          reject(new MediaUploadError("فایل انتخاب‌شده خالی است.", 422));
          return;
        }
        parsed.folderId = folderId;
        parsed.altText = altText;
        resolve(parsed);
      })();
    };

    const fail = (err: MediaUploadError) => {
      if (!error) error = err;
      if (!requestStream.destroyed) {
        requestStream.unpipe(busboy);
        requestStream.destroy();
      }
      if (writeStream && !writeStream.destroyed) {
        writeStream.destroy();
      }
      // پایان دادن صریح به Promise تا در صورت بسته‌نشدن رویداد close باسبوی معطل نمانیم.
      finish();
    };

    requestStream.on("error", () => fail(new MediaUploadError("آپلود فایل ناموفق بود.", 400)));
    busboy.on("error", () => fail(new MediaUploadError("درخواست نامعتبر است.", 400)));
    busboy.on("filesLimit", () => fail(new MediaUploadError("در هر بار فقط یک فایل قابل آپلود است.", 422)));
    busboy.on("fieldsLimit", () => fail(new MediaUploadError("درخواست نامعتبر است.", 400)));
    busboy.on("close", finish);

    busboy.on("field", (name, value) => {
      const text = typeof value === "string" ? value.trim() : "";
      if (name === "mediaFolderId" || name === "folderId" || name === "folder") {
        folderId = text ? text.slice(0, 32) : null;
      } else if (name === "alt") {
        altText = text ? text.slice(0, 255) : null;
      }
    });

    busboy.on("file", (fieldName, file, info) => {
      if (fieldName !== "file" || parsed || error) {
        file.resume();
        return;
      }

      const mimeType = String(info.mimeType ?? "").toLowerCase().split(";")[0].trim();
      const fileType = fileTypeForMime(mimeType);
      const ext = fileType ? extensionForMime(mimeType) : null;
      if (!fileType || !ext) {
        file.resume();
        fail(new MediaUploadError("فرمت فایل پشتیبانی نمی‌شود. فقط تصویر، ویدیو و PDF مجاز است.", 415));
        return;
      }

      const typeLimit = maxSizeForType(fileType);
      const targetPath = path.join(pendingUploadDir(), `${storageId}.${ext}`);
      tempPath = targetPath;

      const current: ParsedMediaUpload = {
        storageId,
        tempPath: targetPath,
        originalName: sanitizeOriginalName(info.filename, ext),
        mimeType,
        fileType,
        sizeBytes: 0,
        folderId: null,
        altText: null,
      };
      parsed = current;

      const out = createWriteStream(targetPath, { flags: "wx" });
      writeStream = out;

      let sizeBytes = 0;
      let streamingStopped = false;

      writeDone = new Promise<void>((resolveWrite) => {
        let done = false;
        const settle = () => {
          if (done) return;
          done = true;
          resolveWrite();
        };
        out.on("finish", () => {
          current.sizeBytes = sizeBytes;
          settle();
        });
        out.on("close", settle);
        out.on("error", () => {
          fail(new MediaUploadError("ذخیره فایل ناموفق بود.", 500));
          settle();
        });
      });

      file.on("data", (chunk: Buffer) => {
        if (streamingStopped) return;
        sizeBytes += chunk.length;
        if (sizeBytes > typeLimit || sizeBytes > MAX_VIDEO_SIZE_BYTES) {
          streamingStopped = true;
          file.unpipe(out);
          file.resume();
          fail(new MediaUploadError(`حجم فایل نباید بیشتر از ${maxSizeLabelFa(fileType)} باشد.`, 413));
        }
      });
      file.on("limit", () => {
        if (streamingStopped) return;
        streamingStopped = true;
        file.unpipe(out);
        file.resume();
        fail(new MediaUploadError(`حجم فایل نباید بیشتر از ${maxSizeLabelFa(fileType)} باشد.`, 413));
      });
      file.on("error", () => fail(new MediaUploadError("آپلود فایل ناموفق بود.", 400)));
      file.pipe(out);
    });

    requestStream.pipe(busboy);
  });
}
