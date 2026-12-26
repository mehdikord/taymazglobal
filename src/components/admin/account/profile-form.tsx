"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Loader2, Mail, Phone, RotateCcw, Save, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  updateOwnProfile,
  type OwnProfileValues,
} from "@/app/admins/(shell)/admins/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, normalizePhone } from "@/lib/utils";

const schema = z.object({
  name: z
    .string()
    .refine((value) => value.trim().length >= 2, "نام و نام خانوادگی را کامل وارد کنید.")
    .refine((value) => value.trim().length <= 120, "نام بیش از حد طولانی است."),
  phone: z
    .string()
    .refine((value) => /^\d{6,}$/.test(normalizePhone(value).trim()), "شماره موبایل معتبر نیست."),
  email: z
    .string()
    .refine((value) => value.trim().length <= 255, "ایمیل بیش از حد طولانی است.")
    .refine(
      (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      "ایمیل معتبر نیست.",
    ),
});

type FormInput = z.input<typeof schema>;
type FormData = z.output<typeof schema>;

export function ProfileForm({ defaultValues }: Readonly<{ defaultValues: OwnProfileValues }>) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormInput, unknown, FormData>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const onSubmit = async (data: FormData) => {
    setPending(true);
    const result = await updateOwnProfile(data);
    setPending(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    reset({
      name: data.name.trim(),
      phone: normalizePhone(data.phone).trim(),
      email: data.email.trim().toLowerCase(),
    });
    router.refresh();
    toast.success("اطلاعات حساب ذخیره شد");
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3 space-y-0">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-navy-soft text-brand-navy">
          <UserRound className="size-[18px]" aria-hidden="true" />
        </span>
        <div>
          <CardTitle className="text-base">اطلاعات حساب</CardTitle>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            نام، شماره موبایل و ایمیل حساب خود را ویرایش کنید.
          </p>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2" data-tour="account-name">
            <Label htmlFor="account-name">نام و نام خانوادگی</Label>
            <Input
              id="account-name"
              className={cn("mt-1.5", errors.name && "border-danger/70")}
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "account-name-error" : undefined}
              {...register("name")}
            />
            {errors.name ? (
              <p
                id="account-name-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-xs font-bold text-danger"
              >
                <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div data-tour="account-phone">
            <Label htmlFor="account-phone">شماره موبایل</Label>
            <div className="relative mt-1.5">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="account-phone"
                dir="ltr"
                className={cn("ps-10", errors.phone && "border-danger/70")}
                autoComplete="tel"
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={errors.phone ? "account-phone-error" : undefined}
                {...register("phone")}
              />
            </div>
            {errors.phone ? (
              <p
                id="account-phone-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-xs font-bold text-danger"
              >
                <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.phone.message}
              </p>
            ) : (
              <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                با این شماره در پنل وارد می‌شوید.
              </p>
            )}
          </div>

          <div data-tour="account-email">
            <Label htmlFor="account-email">ایمیل</Label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="account-email"
                dir="ltr"
                type="email"
                className={cn("ps-10", errors.email && "border-danger/70")}
                autoComplete="email"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "account-email-error" : undefined}
                {...register("email")}
              />
            </div>
            {errors.email ? (
              <p
                id="account-email-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-xs font-bold text-danger"
              >
                <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.email.message}
              </p>
            ) : null}
          </div>
        </CardContent>

        <CardFooter className="flex-wrap gap-3 border-t border-slate-100 pt-5">
          <Button
            type="submit"
            disabled={pending || !isDirty}
            data-tour="account-profile-submit"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {pending ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending || !isDirty}
            onClick={() => reset(defaultValues)}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            لغو تغییرات
          </Button>
          {isDirty ? (
            <span className="text-xs font-bold text-amber-600">تغییرات ذخیره نشده دارید.</span>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}
