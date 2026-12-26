import { CalendarDays, Clock3, Mail, Phone, ShieldCheck } from "lucide-react";

import { AccountForm } from "@/components/admin/account/account-form";
import { ProfileForm } from "@/components/admin/account/profile-form";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

const SECURITY_TIPS = [
  "رمز عبور را حداقل ۸ کاراکتر و ترکیبی از حروف بزرگ و کوچک، عدد و نماد انتخاب کنید.",
  "رمز عبور خود را در اختیار هیچ‌کس قرار ندهید.",
  "از تکرار رمزهای قبلی یا رمزهای ساده مثل شماره موبایل خودداری کنید.",
  "پس از پایان کار با پنل، از حساب خود خارج شوید.",
];

function formatJoinDate(date: Date | null): string | null {
  if (!date) return null;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return null;
  }
}

export default async function AccountPage() {
  const admin = await requireAdmin();
  const initial = admin.name.trim().charAt(0) || "م";
  const joinedAt = formatJoinDate(admin.createdAt);

  return (
    <div className="space-y-6">
      <PageHeader
        tour="account"
        title="حساب کاربری"
        description="اطلاعات حساب خود را ببینید، ویرایش کنید و رمز عبور را تغییر دهید."
        breadcrumb={[{ label: "داشبورد", href: "/admins/dashboard" }, { label: "حساب" }]}
      />

      {/* کارت معرفی حساب */}
      <section
        data-tour="account-profile"
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[var(--shadow-card)]"
      >
        <div className="relative h-28 overflow-hidden bg-brand-navy sm:h-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-16 -top-20 size-64 rounded-full bg-brand-red/30 blur-[90px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -start-10 size-56 rounded-full bg-blue-400/25 blur-[90px]"
          />
        </div>

        <div className="px-5 pb-6 sm:px-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div
                role="img"
                aria-label={`تصویر حساب ${admin.name}`}
                className="grid size-24 shrink-0 place-items-center rounded-2xl -mt-12 border-4 border-white bg-gradient-to-br from-brand-red to-brand-red-dark text-4xl font-black text-white shadow-[0_18px_36px_-14px_rgba(252,20,34,0.75)]"
              >
                <span aria-hidden="true">{initial}</span>
              </div>
              <div className="min-w-0 pb-1">
                <h2 className="truncate text-xl font-extrabold tracking-tight text-slate-900">
                  {admin.name}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Badge variant={admin.isActive ? "success" : "danger"}>
                    {admin.isActive ? "حساب فعال" : "حساب غیرفعال"}
                  </Badge>
                  <Badge variant="default">مدیر سیستم</Badge>
                </div>
              </div>
            </div>

            {joinedAt ? (
              <p className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-500 sm:self-auto">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                عضو از {joinedAt}
              </p>
            ) : null}
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-navy shadow-sm ring-1 ring-slate-100">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-bold text-slate-400">شماره موبایل</dt>
                <dd className="truncate text-sm font-extrabold text-slate-800" dir="ltr">
                  {admin.phone}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-navy shadow-sm ring-1 ring-slate-100">
                <Mail className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-bold text-slate-400">ایمیل</dt>
                <dd className="truncate text-sm font-extrabold text-slate-800" dir="ltr">
                  {admin.email}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <ProfileForm
            defaultValues={{
              name: admin.name,
              phone: admin.phone,
              email: admin.email,
            }}
          />
          <AccountForm />
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center gap-3 space-y-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-navy-soft text-brand-navy">
                <ShieldCheck className="size-[18px]" aria-hidden="true" />
              </span>
              <CardTitle className="text-base">نکات امنیتی</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {SECURITY_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="flex gap-2.5 text-xs font-medium leading-6 text-slate-600"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-red"
                    />
                    {tip}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center gap-3 space-y-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-navy-soft text-brand-navy">
                <Clock3 className="size-[18px]" aria-hidden="true" />
              </span>
              <CardTitle className="text-base">نشست فعلی</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-black text-brand-navy">۱۲ ساعت</p>
              <p className="mt-1.5 text-xs font-medium leading-6 text-slate-500">
                مدت اعتبار نشست شما از زمان ورود ۱۲ ساعت است. پس از پایان این مدت، باید
                دوباره با شماره موبایل و رمز عبور وارد شوید.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
