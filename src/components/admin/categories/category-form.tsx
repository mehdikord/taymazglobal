"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { FolderTree } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  createCategory,
  updateCategory,
  type CategoryFormValues,
} from "@/app/admins/(shell)/categories/actions";
import { TranslationsEditor } from "@/components/admin/translations-editor";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { slugify } from "@/lib/admin/helpers";
import { collectDescendantIds } from "@/lib/categories/tree";
import type { CategoryOption } from "@/lib/repositories/categories.admin";
import type { LocalizedText } from "@/types";

const localized = z.object({
  fa: z.string().min(1, "متن فارسی الزامی است"),
  en: z.string(),
  tr: z.string(),
  ru: z.string(),
});

const schema = z.object({
  slug: z.string().min(2, "اسلاگ را وارد کنید"),
  parentId: z.string(),
  gradient: z.string(),
  accent: z.string(),
  sortOrder: z.coerce.number().int().min(0),
  isActive: z.boolean().default(true),
  title: localized,
  description: localized,
});

type FormInput = z.input<typeof schema>;
type FormData = z.output<typeof schema>;

type CategoryDefaults = {
  id: string;
  parentId: string | null;
  slug: string;
  gradient: string | null;
  accent: string | null;
  sortOrder: number;
  isActive: boolean;
  title: LocalizedText;
  description: LocalizedText;
};

export function CategoryForm({
  defaultValues,
  parentOptions,
  initialParentId = "",
  inheritStyle,
}: Readonly<{
  defaultValues?: CategoryDefaults;
  parentOptions: CategoryOption[];
  initialParentId?: string;
  inheritStyle?: { gradient: string | null; accent: string | null };
}>) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const editing = Boolean(defaultValues);

  // در ویرایش، خود دسته و زیردسته‌هایش نمی‌توانند والد باشند (جلوگیری از چرخه)
  const allowedParents = useMemo(() => {
    if (!defaultValues) return parentOptions;
    const blocked = collectDescendantIds(
      parentOptions.map((option) => ({ id: option.value, parentId: option.parentId })),
      defaultValues.id,
    );
    return parentOptions.filter((option) => !blocked.has(option.value));
  }, [defaultValues, parentOptions]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormInput, unknown, FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      slug: defaultValues?.slug ?? "",
      parentId: defaultValues ? (defaultValues.parentId ?? "") : initialParentId,
      gradient: defaultValues?.gradient ?? inheritStyle?.gradient ?? "linear-gradient(135deg,#123977,#1c55c0)",
      accent: defaultValues?.accent ?? inheritStyle?.accent ?? "#123977",
      sortOrder: defaultValues?.sortOrder ?? 0,
      isActive: defaultValues?.isActive ?? true,
      title: defaultValues?.title ?? { fa: "", en: "", tr: "", ru: "" },
      description: defaultValues?.description ?? { fa: "", en: "", tr: "", ru: "" },
    },
  });

  function handleTitleChange(value: { fa: string; en: string; tr: string; ru: string }) {
    setValue("title", value);
    if (!editing && !watch("slug") && value.en) setValue("slug", slugify(value.en));
  }

  const selectedParent = parentOptions.find((option) => option.value === watch("parentId"));
  const ownTitle = watch("title")?.fa || "دسته‌ی جدید";
  const childCount = defaultValues
    ? parentOptions.filter((option) => option.parentId === defaultValues.id).length
    : 0;

  async function onSubmit(data: FormData) {
    setPending(true);
    const result = editing
      ? await updateCategory(defaultValues!.id, data)
      : await createCategory(data);
    setPending(false);

    if (result.ok) {
      toast.success(editing ? "دسته به‌روزرسانی شد" : "دسته ایجاد شد");
      router.push("/admins/categories");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-base font-extrabold text-slate-900">جایگاه در درخت</h2>
        <p className="mb-4 text-sm text-slate-500">
          برای ساخت دسته‌ی اصلی «بدون والد» را انتخاب کنید؛ در غیر این صورت این دسته زیرمجموعه‌ی دسته‌ی انتخابی می‌شود.
        </p>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-end">
          <div className="flex flex-col gap-2" data-tour="category-parent">
            <Label htmlFor="parentId">دسته‌ی والد</Label>
            <Select id="parentId" {...register("parentId")}>
              <option value="">— بدون والد (دسته‌ی اصلی) —</option>
              {allowedParents.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          <div
            data-tour="category-path"
            className="flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm"
          >
            <FolderTree aria-hidden="true" className="size-4 shrink-0 text-brand-navy" />
            <span className="font-medium text-slate-500">مسیر:</span>
            {selectedParent ? (
              <span className="font-bold text-slate-600">{selectedParent.pathLabel}</span>
            ) : (
              <span className="font-bold text-slate-600">ریشه</span>
            )}
            <span aria-hidden="true" className="text-slate-300">›</span>
            <span className="rounded-lg bg-brand-navy px-2 py-0.5 font-extrabold text-white">{ownTitle}</span>
            {childCount > 0 ? (
              <span className="ms-auto text-xs font-bold text-slate-400">
                {childCount.toLocaleString("fa-IR")} زیردسته همراه این دسته جابه‌جا می‌شود
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-slate-900">اطلاعات پایه</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2" data-tour="category-slug">
            <Label htmlFor="slug">اسلاگ</Label>
            <Input id="slug" dir="ltr" placeholder="construction-materials" disabled={editing} {...register("slug")} />
            {errors.slug ? <p className="text-xs font-medium text-red-600">{errors.slug.message}</p> : null}
          </div>
          <div className="flex flex-col gap-2" data-tour="category-sort-order">
            <Label htmlFor="sortOrder">ترتیب نمایش</Label>
            <Input id="sortOrder" type="number" min={0} {...register("sortOrder")} />
          </div>
          <div className="flex flex-col gap-2" data-tour="category-gradient">
            <Label htmlFor="gradient">گرادیان نمایش (CSS)</Label>
            <Input id="gradient" dir="ltr" placeholder="linear-gradient(…)" {...register("gradient")} />
          </div>
          <div className="flex items-end gap-4 pb-1" data-tour="category-style">
            <div className="flex flex-col gap-1.5">
              <Label>رنگ تم</Label>
              <Input type="color" className="h-11 w-14 p-1" {...register("accent")} />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-slate-700">
              <Checkbox {...register("isActive")} />
              فعال
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-slate-900">محتوا (۴ زبان)</h2>
        <div className="flex flex-col gap-6">
          <TranslationsEditor tour="category-title" label="عنوان" value={watch("title")} onChange={handleTitleChange} />
          <TranslationsEditor tour="category-description" label="توضیحات" type="textarea" rows={3} value={watch("description")} onChange={(v) => setValue("description", v)} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2" data-tour="form-actions">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>
          انصراف
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "در حال ذخیره…" : editing ? "ذخیره تغییرات" : "ایجاد دسته"}
        </Button>
      </div>
    </form>
  );
}
