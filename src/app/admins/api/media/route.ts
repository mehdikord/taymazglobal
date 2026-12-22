import { NextResponse, type NextRequest } from "next/server";

import { getCurrentAdminProfile } from "@/lib/admin/session";
import { resumePendingMediaJobs } from "@/lib/media/image-processor";
import { normalizeMediaPageSize } from "@/lib/media/constants";
import {
  getMediaCountsAdmin,
  getMediaStatsAdmin,
  listMediaAdmin,
  listMediaFoldersAdmin,
} from "@/lib/repositories/media.admin";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const admin = await getCurrentAdminProfile();
  if (!admin) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  // کارهای ناتمام پس از ری‌استارت سرور به‌صورت خودکار از سر گرفته می‌شوند.
  void resumePendingMediaJobs();

  const { searchParams } = req.nextUrl;
  const pageSize = normalizeMediaPageSize(searchParams.get("pageSize"));
  const rawTypes = searchParams.get("types");
  const parsedTypes = rawTypes
    ? rawTypes
        .split(",")
        .map((value) => value.trim())
        .filter((value): value is "image" | "video" | "pdf" | "other" =>
          ["image", "video", "pdf", "other"].includes(value),
        )
    : undefined;
  const requestedTypes = parsedTypes && parsedTypes.length > 0 ? parsedTypes : undefined;
  const [{ rows, total, page, totalPages }, folders, counts, stats] = await Promise.all([
    listMediaAdmin({
      q: searchParams.get("q") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      types: requestedTypes,
      folderId: searchParams.get("folderId") ?? undefined,
      page: Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
      pageSize,
    }),
    listMediaFoldersAdmin(),
    getMediaCountsAdmin(),
    getMediaStatsAdmin(),
  ]);

  return NextResponse.json({
    ok: true,
    data: { items: rows, total, page, pageSize, totalPages, folders, counts, stats },
  });
}
