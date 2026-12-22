import { MediaLibrary } from "@/components/admin/media/media-library";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/guard";
import { DEFAULT_MEDIA_PAGE_SIZE } from "@/lib/media/constants";
import {
  getMediaCountsAdmin,
  getMediaStatsAdmin,
  listMediaAdmin,
  listMediaFoldersAdmin,
} from "@/lib/repositories/media.admin";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  await requireAdmin();

  const [listResult, folders, counts, stats] = await Promise.all([
    listMediaAdmin({ page: 1, pageSize: DEFAULT_MEDIA_PAGE_SIZE }),
    listMediaFoldersAdmin(),
    getMediaCountsAdmin(),
    getMediaStatsAdmin(),
  ]);

  return (
    <div>
      <PageHeader
        tour="media"
        title="رسانه"
        description="مدیریت تصاویر، ویدیوها و فایل‌های PDF — تصاویر جدید به‌صورت خودکار در پس‌زمینه به WebP تبدیل و بهینه می‌شوند."
        breadcrumb={[{ label: "مدیریت محتوا", href: "/admins/dashboard" }, { label: "رسانه" }]}
      />
      <MediaLibrary
        initialItems={listResult.rows}
        initialFolders={folders}
        initialTotal={listResult.total}
        initialPage={listResult.page}
        initialPageSize={listResult.pageSize}
        initialCounts={counts}
        initialStats={stats}
      />
    </div>
  );
}
