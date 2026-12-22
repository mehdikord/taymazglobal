import { NextResponse, type NextRequest } from "next/server";

import { getCurrentAdminProfile } from "@/lib/admin/session";
import { getMediaStatusesAdmin } from "@/lib/repositories/media.admin";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const admin = await getCurrentAdminProfile();
  if (!admin) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  const idsParam = req.nextUrl.searchParams.get("ids") ?? "";
  const ids = idsParam
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 60);

  const items = await getMediaStatusesAdmin(ids);
  return NextResponse.json({ ok: true, data: { items } });
}
