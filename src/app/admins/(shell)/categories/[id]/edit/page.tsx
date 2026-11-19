import { notFound } from "next/navigation";

import { CategoryForm } from "@/components/admin/categories/category-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/guard";
import { getCategoryAdmin, listCategoryOptions } from "@/lib/repositories/categories.admin";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditCategoryPage({ params }: PageProps) {
  await requireAdmin();
  const { id } = await params;
  const [category, parentOptions] = await Promise.all([getCategoryAdmin(id), listCategoryOptions()]);
  if (!category) notFound();

  const pathLabel = parentOptions.find((option) => option.value === category.id)?.pathLabel;

  return (
    <div>
      <PageHeader
        title={`ویرایش دسته ${category.title.fa || category.slug}`}
        description={pathLabel && pathLabel.includes("›") ? `مسیر: ${pathLabel}` : "به‌روزرسانی اطلاعات دسته"}
        breadcrumb={[{ label: "دسته‌بندی‌ها", href: "/admins/categories" }, { label: category.slug }]}
      />
      <CategoryForm defaultValues={category} parentOptions={parentOptions} />
    </div>
  );
}
