import { CategoryForm } from "@/components/admin/categories/category-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/guard";
import { getCategoryAdmin, listCategoryOptions } from "@/lib/repositories/categories.admin";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ parent?: string }>;
};

export default async function NewCategoryPage({ searchParams }: PageProps) {
  await requireAdmin();
  const { parent } = await searchParams;
  const parentId = parent && /^\d+$/.test(parent) ? parent : "";

  const [parentOptions, parentCategory] = await Promise.all([
    listCategoryOptions(),
    parentId ? getCategoryAdmin(parentId) : Promise.resolve(null),
  ]);
  const parentLabel = parentOptions.find((option) => option.value === parentId)?.pathLabel;

  return (
    <div>
      <PageHeader
        tour="categories-new"
        title={parentLabel ? "افزودن زیردسته" : "افزودن دسته‌بندی"}
        description={
          parentLabel
            ? `زیردسته‌ی جدید داخل «${parentLabel}» ساخته می‌شود.`
            : "دسته را با ترجمه، گرادیان و رنگ تم ثبت کنید."
        }
        breadcrumb={[
          { label: "دسته‌بندی‌ها", href: "/admins/categories" },
          { label: parentLabel ? "افزودن زیردسته" : "افزودن دسته" },
        ]}
      />
      <CategoryForm
        parentOptions={parentOptions}
        initialParentId={parentCategory ? parentId : ""}
        inheritStyle={
          parentCategory
            ? {
                gradient: parentCategory.gradient,
                // input رنگ فقط کد hex می‌پذیرد؛ رنگ‌های قدیمی به‌صورت کلاس Tailwind به ارث نمی‌رسند
                accent: /^#[0-9a-f]{6}$/i.test(parentCategory.accent ?? "") ? parentCategory.accent : null,
              }
            : undefined
        }
      />
    </div>
  );
}
