"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { changeOwnPassword } from "@/app/admins/(shell)/admins/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    currentPassword: z.string().min(1, "رمز فعلی را وارد کنید."),
    newPassword: z.string().min(8, "رمز جدید باید حداقل ۸ کاراکتر باشد."),
    confirmPassword: z.string().min(1, "تکرار رمز جدید را وارد کنید."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "تکرار رمز جدید یکسان نیست.",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "رمز جدید باید با رمز فعلی متفاوت باشد.",
  });

type FormInput = z.input<typeof schema>;
type FormData = z.output<typeof schema>;

const PASSWORD_RULES = [
  { label: "حداقل ۸ کاراکتر", test: (value: string) => value.length >= 8 },
  {
    label: "حروف بزرگ و کوچک",
    test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
  { label: "حداقل یک عدد", test: (value: string) => /\d/.test(value) },
  { label: "یک نماد خاص", test: (value: string) => /[^A-Za-z0-9\s]/.test(value) },
];

const STRENGTH_LEVELS = [
  { label: "خیلی ضعیف", bar: "bg-danger", text: "text-danger" },
  { label: "ضعیف", bar: "bg-danger", text: "text-danger" },
  { label: "متوسط", bar: "bg-warning", text: "text-amber-600" },
  { label: "خوب", bar: "bg-brand-navy", text: "text-brand-navy" },
  { label: "قوی", bar: "bg-success", text: "text-success" },
];

function PasswordField({
  id,
  label,
  hint,
  error,
  tour,
  autoComplete,
  registration,
}: Readonly<{
  id: string;
  label: string;
  hint?: string;
  error?: string;
  tour?: string;
  autoComplete: string;
  registration: UseFormRegisterReturn;
}>) {
  const [visible, setVisible] = useState(false);
  const { ref, ...field } = registration;

  return (
    <div data-tour={tour}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {hint ? <span className="text-[11px] font-medium text-slate-400">{hint}</span> : null}
      </div>
      <div className="relative mt-1.5">
        <Input
          ref={ref}
          id={id}
          dir="ltr"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          className={cn("ps-12", error && "border-danger/70")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...field}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `پنهان کردن ${label}` : `نمایش ${label}`}
          aria-pressed={visible}
          className="absolute end-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-navy focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-red/25"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-center gap-1 text-xs font-bold text-danger"
        >
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function AccountForm() {
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormInput, unknown, FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword") ?? "";
  const passedRules = PASSWORD_RULES.filter((rule) => rule.test(newPassword)).length;
  const strength = STRENGTH_LEVELS[passedRules];

  const onSubmit = async (data: FormData) => {
    setPending(true);
    const result = await changeOwnPassword(data.currentPassword, data.newPassword);
    setPending(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    reset();
    toast.success("رمز عبور تغییر کرد");
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3 space-y-0">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-navy-soft text-brand-navy">
          <KeyRound className="size-[18px]" aria-hidden="true" />
        </span>
        <div>
          <CardTitle className="text-base">تغییر رمز عبور</CardTitle>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            برای تغییر رمز، ابتدا رمز فعلی خود را وارد کنید.
          </p>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="max-w-lg space-y-5">
          <PasswordField
            id="current-password"
            label="رمز فعلی"
            tour="account-current-password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            registration={register("currentPassword")}
          />

          <div>
            <PasswordField
              id="new-password"
              label="رمز جدید"
              hint="حداقل ۸ کاراکتر"
              tour="account-new-password"
              autoComplete="new-password"
              error={errors.newPassword?.message}
              registration={register("newPassword")}
            />

            {newPassword ? (
              <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold text-slate-500">قدرت رمز</span>
                  <span className={cn("text-[11px] font-extrabold", strength.text)}>
                    {strength.label}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className={cn(
                        "h-1.5 rounded-full transition-colors duration-300",
                        index < passedRules ? strength.bar : "bg-slate-200",
                      )}
                    />
                  ))}
                </div>
                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {PASSWORD_RULES.map((rule) => {
                    const passed = rule.test(newPassword);
                    return (
                      <li
                        key={rule.label}
                        className={cn(
                          "flex items-center gap-1.5 text-[11px] font-bold transition-colors",
                          passed ? "text-success" : "text-slate-400",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-4 shrink-0 place-items-center rounded-full",
                            passed ? "bg-success/15 text-success" : "bg-slate-200/70 text-slate-400",
                          )}
                        >
                          {passed ? (
                            <Check className="size-3" aria-hidden="true" />
                          ) : (
                            <X className="size-3" aria-hidden="true" />
                          )}
                        </span>
                        {rule.label}
                        <span className="sr-only">{passed ? "رعایت شده" : "رعایت نشده"}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>

          <PasswordField
            id="confirm-password"
            label="تکرار رمز جدید"
            tour="account-confirm-password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            registration={register("confirmPassword")}
          />
        </CardContent>

        <CardFooter className="flex-wrap gap-3 border-t border-slate-100 pt-5">
          <Button type="submit" disabled={pending} data-tour="account-submit">
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <KeyRound className="size-4" aria-hidden="true" />
            )}
            {pending ? "در حال تغییر رمز..." : "تغییر رمز عبور"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending || !isDirty}
            onClick={() => reset()}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            پاک کردن
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
