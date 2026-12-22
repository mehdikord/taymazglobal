import type { TourStep } from "../engine";
import { finalTourStep, introStep } from "./shared";

export const settingsTour: TourStep[] = [
  introStep(
    "<p>در این صفحه اطلاعات عمومی سایت، راه‌های تماس و نشانی شبکه‌های اجتماعی را ویرایش می‌کنید. این اطلاعات در سایت و بخش‌های عمومی آن استفاده می‌شوند.</p>",
    "تنظیمات سایت",
  ),
  {
    target: "settings-name",
    side: "bottom",
    align: "start",
    title: "نام سایت",
    description:
      "<p>نام سایت را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است؛ زبان‌های دیگر اختیاری‌اند.</div>",
  },
  {
    target: "settings-tagline",
    side: "bottom",
    align: "start",
    title: "شعار / معرفی کوتاه",
    description:
      "<p>شعار یا معرفی کوتاه سایت را در چهار زبان وارد کنید؛ می‌توانید چند خطی بنویسید.</p><div class=\"tour-note\">متن فارسی این فیلد هم الزامی است.</div>",
  },
  {
    target: "settings-phones",
    side: "top",
    align: "start",
    title: "تلفن‌ها",
    description:
      "<p>شماره‌های تلفن را وارد کنید؛ هر شماره در یک خط جداگانه (مثلاً <b dir=\"ltr\">+98912xxx</b>).</p><div class=\"tour-note\">اولین شماره این فهرست در فوتر سایت نمایش داده می‌شود.</div>",
  },
  {
    target: "settings-emails",
    side: "top",
    align: "start",
    title: "ایمیل‌ها",
    description:
      "<p>نشانی‌های ایمیل را وارد کنید؛ هر ایمیل در یک خط جداگانه.</p><div class=\"tour-note\">اولین ایمیل این فهرست در فوتر سایت نمایش داده می‌شود.</div>",
  },
  {
    target: "settings-telegram",
    side: "bottom",
    align: "start",
    title: "تلگرام",
    description:
      "<p>نشانی کامل صفحه یا کانال تلگرام را وارد کنید (مثلاً <b dir=\"ltr\">https://t.me/username</b>).</p>",
  },
  {
    target: "settings-instagram",
    side: "bottom",
    align: "start",
    title: "اینستاگرام",
    description:
      "<p>نشانی صفحه اینستاگرام را وارد کنید (مثلاً <b dir=\"ltr\">https://instagram.com/username</b>).</p>",
  },
  {
    target: "settings-whatsapp",
    side: "bottom",
    align: "start",
    title: "واتساپ",
    description:
      "<p>لینک واتساپ را وارد کنید (مثلاً <b dir=\"ltr\">https://wa.me/98912xxxxxxx</b>).</p>",
  },
  {
    target: "settings-linkedin",
    side: "bottom",
    align: "start",
    title: "لینکدین",
    description:
      "<p>نشانی صفحه لینکدین را وارد کنید (مثلاً <b dir=\"ltr\">https://linkedin.com/in/username</b>).</p><div class=\"tour-note\">فیلدهای شبکه‌های اجتماعی اختیاری‌اند؛ هر موردی که خالی بماند در سایت نمایش داده نمی‌شود.</div>",
  },
  {
    target: "settings-actions",
    side: "top",
    align: "end",
    title: "ذخیره تغییرات",
    description:
      "<p>دکمه <b>ذخیره تنظیمات</b> تغییرات را ذخیره می‌کند و در سایت اعمال می‌کند. پس از ذخیره، پیام موفقیت نمایش داده می‌شود و در همین صفحه می‌مانید.</p><p>دکمه <b>انصراف</b> صفحه را تازه‌سازی می‌کند.</p><div class=\"tour-note\">تا زمانی که متن فارسی نام سایت یا شعار خالی باشد، ذخیره انجام نمی‌شود و خطای اعتبارسنجی نمایش داده می‌شود.</div>",
  },
  finalTourStep(),
];
