import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { NextResponse } from "next/server";

import { CONTENT_TYPES, SERVE_EXTENSION_ORDER } from "@/lib/media/constants";
import { pendingUploadDir, uploadRoot } from "@/lib/media/paths";

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

const SEGMENT_PATTERN = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/;

type ResolvedFile = {
  filePath: string;
  ext: string;
  isPending: boolean;
  isStablePath: boolean;
};

async function isFile(filePath: string): Promise<boolean> {
  try {
    const info = await stat(filePath);
    return info.isFile();
  } catch {
    return false;
  }
}

/**
 * مسیرهای دارای پسوند (فایل‌های قدیمی) مستقیم سرو می‌شوند.
 * مسیرهای پایدار بدون پسوند (`/uploads/{storageId}`) ابتدا در ریشه و سپس در پوشه موقت
 * با ترتیب اولویت پسوندها (webp در اولویت) جست‌وجو می‌شوند.
 */
async function resolveFile(segments: string[]): Promise<ResolvedFile | null> {
  const root = uploadRoot();
  const last = segments[segments.length - 1];
  const extInName = path.extname(last).slice(1).toLowerCase();
  const directPath = path.join(root, ...segments);

  if (!directPath.startsWith(root + path.sep)) return null;

  if (extInName) {
    if (await isFile(directPath)) {
      return { filePath: directPath, ext: extInName, isPending: false, isStablePath: false };
    }
    return null;
  }

  const parentSegments = segments.slice(0, -1);
  const directories: Array<{ dir: string; isPending: boolean }> = [
    { dir: root, isPending: false },
    { dir: pendingUploadDir(), isPending: true },
  ];

  for (const { dir, isPending } of directories) {
    for (const ext of SERVE_EXTENSION_ORDER) {
      const candidate = path.join(/* turbopackIgnore: true */ dir, ...parentSegments, `${last}.${ext}`);
      if (!candidate.startsWith(dir + path.sep)) continue;
      if (await isFile(candidate)) {
        return { filePath: candidate, ext, isPending, isStablePath: true };
      }
    }
  }

  return null;
}

function parseRange(rangeHeader: string, size: number): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return null;

  let start: number;
  let end: number;
  if (!rawStart) {
    // bytes=-N : N بایت آخر
    const suffixLength = Number.parseInt(rawEnd, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, size - suffixLength);
    end = size - 1;
  } else {
    start = Number.parseInt(rawStart, 10);
    end = rawEnd ? Number.parseInt(rawEnd, 10) : size - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (start < 0 || start >= size || end < start) return null;
  return { start, end: Math.min(end, size - 1) };
}

function toWebStream(filePath: string, range?: { start: number; end: number }): ReadableStream<Uint8Array> {
  const nodeStream = range
    ? createReadStream(filePath, { start: range.start, end: range.end })
    : createReadStream(filePath);
  return Readable.toWeb(nodeStream) as unknown as ReadableStream<Uint8Array>;
}

export async function GET(req: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await context.params;

  if (segments.length === 0 || !segments.every((segment) => SEGMENT_PATTERN.test(segment))) {
    return new NextResponse("Not found", { status: 404 });
  }

  const resolved = await resolveFile(segments);
  if (!resolved) {
    return new NextResponse("Not found", { status: 404 });
  }

  let info;
  try {
    info = await stat(resolved.filePath);
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }

  const etag = `W/"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`;
  const cacheControl = resolved.isPending
    ? "no-store"
    : resolved.isStablePath
      ? "public, max-age=0, must-revalidate"
      : "public, max-age=31536000, immutable";

  const baseHeaders: Record<string, string> = {
    "Content-Type": CONTENT_TYPES[resolved.ext] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": cacheControl,
    ETag: etag,
    "Last-Modified": info.mtime.toUTCString(),
    "X-Content-Type-Options": "nosniff",
  };

  const rangeHeader = req.headers.get("range");
  if (!rangeHeader && req.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers: baseHeaders });
  }

  if (rangeHeader) {
    const range = parseRange(rangeHeader, info.size);
    if (!range) {
      return new NextResponse(null, {
        status: 416,
        headers: { ...baseHeaders, "Content-Range": `bytes */${info.size}` },
      });
    }
    const stream = toWebStream(resolved.filePath, range);
    return new NextResponse(stream as unknown as BodyInit, {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${range.start}-${range.end}/${info.size}`,
        "Content-Length": String(range.end - range.start + 1),
      },
    });
  }

  const stream = toWebStream(resolved.filePath);
  return new NextResponse(stream as unknown as BodyInit, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(info.size),
    },
  });
}
