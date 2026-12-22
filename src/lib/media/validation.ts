import "server-only";

import { open } from "node:fs/promises";

import type { MediaTypeValue } from "@/lib/media/constants";

/**
 * بررسی امضای فایل (magic bytes) برای اطمینان از اینکه محتوای فایل با نوع اعلام‌شده هم‌خوانی دارد.
 * این بررسی از جعل MIME توسط کلاینت جلوگیری می‌کند.
 */
export async function matchesUploadedFileSignature(
  filePath: string,
  mimeType: string,
  fileType: MediaTypeValue,
): Promise<boolean> {
  let handle;
  try {
    handle = await open(filePath, "r");
  } catch {
    return false;
  }

  try {
    const head = Buffer.alloc(32);
    const { bytesRead } = await handle.read(head, 0, head.length, 0);
    const buffer = head.subarray(0, bytesRead);
    return matchesSignature(buffer, mimeType, fileType);
  } catch {
    return false;
  } finally {
    await handle.close().catch(() => undefined);
  }
}

function startsWithAscii(buffer: Buffer, offset: number, value: string): boolean {
  if (buffer.length < offset + value.length) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (buffer[offset + index] !== value.charCodeAt(index)) return false;
  }
  return true;
}

function matchesSignature(buffer: Buffer, mimeType: string, fileType: MediaTypeValue): boolean {
  if (fileType === "image") {
    switch (mimeType) {
      case "image/jpeg":
        return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
      case "image/png":
        return (
          buffer.length >= 8 &&
          buffer[0] === 0x89 &&
          buffer[1] === 0x50 &&
          buffer[2] === 0x4e &&
          buffer[3] === 0x47 &&
          buffer[4] === 0x0d &&
          buffer[5] === 0x0a &&
          buffer[6] === 0x1a &&
          buffer[7] === 0x0a
        );
      case "image/gif":
        return startsWithAscii(buffer, 0, "GIF87a") || startsWithAscii(buffer, 0, "GIF89a");
      case "image/webp":
        return startsWithAscii(buffer, 0, "RIFF") && startsWithAscii(buffer, 8, "WEBP");
      case "image/avif": {
        if (!startsWithAscii(buffer, 4, "ftyp") || buffer.length < 12) return false;
        // برند اصلی یا برندهای سازگار شامل avif/avis باشند.
        const brands: string[] = [];
        const boxSize = buffer.readUInt32BE(0);
        const limit = Math.min(buffer.length, Math.max(12, Math.min(boxSize, 32)));
        for (let offset = 8; offset + 4 <= limit; offset += 4) {
          if (offset === 12) continue; // minor version
          brands.push(buffer.subarray(offset, offset + 4).toString("ascii"));
        }
        return brands.some((brand) => brand === "avif" || brand === "avis" || brand === "mif1");
      }
      default:
        return false;
    }
  }

  if (fileType === "video") {
    if (mimeType === "video/mp4") {
      return startsWithAscii(buffer, 4, "ftyp");
    }
    if (mimeType === "video/webm") {
      return buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
    }
    return false;
  }

  if (fileType === "pdf") {
    return startsWithAscii(buffer, 0, "%PDF-");
  }

  return false;
}
