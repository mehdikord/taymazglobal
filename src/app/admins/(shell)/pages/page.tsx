import { FileText } from "lucide-react";

import { PageContentForm } from "@/components/admin/pages/page-content-form";
import { PageHeader } from "@/components/admin/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requireAdmin } from "@/lib/admin/guard";
import { getPageContentTranslations } from "@/lib/repositories/pages";

export const dynamic = "force-dynamic";

export default async function PagesPage() {
  await requireAdmin();
  const aboutContent = await getPageContentTranslations("about");

  return (
    <div>
      <PageHeader
        title="مدیریت صفحات"
        description="محتوای صفحات سایت را در چهار زبان ویرایش کنید. تغییرات پس از ذخیره بلافاصله در سایت نمایش داده می‌شود."
        breadcrumb={[{ label: "مدیریت صفحات" }]}
      />

      <Tabs defaultValue="about" className="w-full">
        <TabsList className="h-auto w-full justify-start gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm sm:w-auto">
          <TabsTrigger value="about" className="inline-flex items-center gap-2 px-5 py-2.5">
            <FileText className="size-4" aria-hidden="true" />
            درباره ما
          </TabsTrigger>
        </TabsList>

        <TabsContent value="about" className="mt-5">
          <PageContentForm slug="about" defaultValues={aboutContent} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
