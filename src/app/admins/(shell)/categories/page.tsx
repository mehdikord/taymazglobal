import { Plus } from "lucide-react";
import Link from "next/link";

import { CategoriesTree } from "@/components/admin/categories/categories-tree";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/guard";
import { listCategoryTreeAdmin } from "@/lib/repositories/categories.admin";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdmin();
  const rows = await listCategoryTreeAdmin();

  return (
    <div>
      <PageHeader
        tour="categories"
        title="دسته‌بندی محصولات"
        description="ساختار درختی دسته‌ها؛ هر دسته می‌تواند زیردسته‌های چندسطحی داشته باشد."
        breadcrumb={[{ label: "مدیریت محتوا", href: "/admins/dashboard" }, { label: "دسته‌بندی‌ها" }]}
        actions={
          <Link href="/admins/categories/new">
            <Button>
              <Plus className="size-4" aria-hidden="true" />
              افزودن دسته اصلی
            </Button>
          </Link>
        }
      />
      <CategoriesTree rows={rows} />
    </div>
  );
}
