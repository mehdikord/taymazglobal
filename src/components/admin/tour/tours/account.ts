import type { TourStep } from "../engine";
import { finalTourStep, introStep } from "./shared";

export const accountTour: TourStep[] = [
  introStep(
    "<p>در این صفحه رمز عبور حساب خودتان را تغییر می‌دهید. برای تغییر رمز، باید رمز فعلی را بدانید.</p>",
    "تنظیمات حساب",
  ),
  {
    target: "account-current-password",
    side: "bottom",
    align: "start",
    title: "رمز فعلی",
    description:
      "<p>رمز عبوری را که اکنون با آن وارد پنل می‌شوید وارد کنید.</p>",
  },
  {
    target: "account-new-password",
    side: "bottom",
    align: "start",
    title: "رمز جدید",
    description:
      "<p>رمز جدید را وارد کنید؛ باید حداقل <b>۸ کاراکتر</b> باشد.</p>",
  },
  {
    target: "account-confirm-password",
    side: "bottom",
    align: "start",
    title: "تکرار رمز جدید",
    description:
      "<p>رمز جدید را دوباره وارد کنید تا از درستی آن مطمئن شوید.</p><div class=\"tour-note\">اگر این مقدار با «رمز جدید» یکسان نباشد، پیام خطا نمایش داده می‌شود و رمز تغییر نمی‌کند.</div>",
  },
  {
    target: "account-submit",
    side: "top",
    align: "start",
    title: "تغییر رمز عبور",
    description:
      "<p>این دکمه رمز فعلی را بررسی می‌کند و در صورت درستی، رمز جدید را ذخیره می‌کند. پس از موفقیت، پیام «رمز عبور تغییر کرد» نمایش داده می‌شود و فیلدها خالی می‌شوند.</p><div class=\"tour-note\">اگر رمز فعلی را اشتباه وارد کنید، پیام «رمز فعلی نادرست است» نمایش داده می‌شود.</div>",
  },
  finalTourStep(),
];
