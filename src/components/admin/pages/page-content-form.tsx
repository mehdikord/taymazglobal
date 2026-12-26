"use client";

import { ExternalLink, RotateCcw, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { savePageContent } from "@/app/admins/(shell)/pages/actions";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { LOCALE_KEYS, LOCALE_META } from "@/components/admin/translations-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PageContentSlug } from "@/lib/content/pages";
import { hasPageContent } from "@/lib/content/sanitize";
import { cn } from "@/lib/utils";
import type { LocalizedText } from "@/types";

const PLACEHOLDERS: Record<(typeof LOCALE_KEYS)[number], string> = {
  fa: "داستان تایماز گلوبال را اینجا بنویسید…",
  en: "Write the Taymaz Global story here…",
  tr: "Taymaz Global'in hikâyesini buraya yazın…",
  ru: "Напишите историю Taymaz Global здесь…",
};

export function PageContentForm({
  slug,
  defaultValues,
}: Readonly<{ slug: PageContentSlug; defaultValues: LocalizedText }>) {
  const router = useRouter();
  const [values, setValues] = useState<LocalizedText>(defaultValues);
  const [savedValues, setSavedValues] = useState<LocalizedText>(defaultValues);
  const [pending, setPending] = useState(false);

  const dirty = LOCALE_KEYS.some((locale) => values[locale] !== savedValues[locale]);

  async function handleSave() {
    setPending(true);
    const result = await savePageContent(slug, values);
    setPending(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    setSavedValues(values);
    toast.success("محتوا ذخیره شد", {
      description: "تغییرات در صفحه درباره ما نمایش داده می‌شود.",
    });
    router.refresh();
  }

  function handleReset() {
    setValues(savedValues);
    toast.info("تغییرات ذخیره‌نشده لغو شد.");
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-slate-900">محتوای صفحه درباره ما</h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-6 text-slate-500">
            این متن در بخش «داستان ما» صفحه درباره ما نمایش داده می‌شود. می‌توانید از تیتر، فهرست،
            نقل‌قول، لینک و تصویرهای کتابخانه رسانه استفاده کنید.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link href="/fa/about" target="_blank">
            <ExternalLink className="size-4" aria-hidden="true" />
            مشاهده صفحه
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="fa" className="mt-6">
        <TabsList className="h-auto w-full justify-start gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 sm:w-auto">
          {LOCALE_KEYS.map((locale) => (
            <TabsTrigger
              key={locale}
              value={locale}
              className="inline-flex flex-1 items-center gap-2 px-4 py-2.5 sm:flex-none"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rounded-full transition-colors",
                  hasPageContent(values[locale]) ? "bg-emerald-500" : "bg-slate-300",
                )}
              />
              {LOCALE_META[locale].label}
            </TabsTrigger>
          ))}
        </TabsList>

        {LOCALE_KEYS.map((locale) => (
          <TabsContent key={locale} value={locale} className="mt-5">
            <RichTextEditor
              key={locale}
              value={values[locale]}
              onChange={(html) => setValues((prev) => ({ ...prev, [locale]: html }))}
              dir={LOCALE_META[locale].dir}
              placeholder={PLACEHOLDERS[locale]}
              ariaLabel={`محتوای صفحه درباره ما — ${LOCALE_META[locale].label}`}
            />
          </TabsContent>
        ))}
      </Tabs>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-6 text-slate-400">
          پس از ذخیره، محتوا بلافاصله در صفحه درباره ما نمایش داده می‌شود.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Button type="button" variant="outline" onClick={handleReset} disabled={!dirty || pending}>
            <RotateCcw className="size-4" aria-hidden="true" />
            بازگردانی
          </Button>
          <Button type="button" onClick={handleSave} disabled={!dirty || pending}>
            <Save className="size-4" aria-hidden="true" />
            {pending ? "در حال ذخیره…" : "ذخیره تغییرات"}
          </Button>
        </div>
      </div>
    </div>
  );
}
