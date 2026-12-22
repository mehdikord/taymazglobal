import type { TourStep } from "../engine";
import {
  actionsStep,
  filtersStep,
  finalTourStep,
  formActionsStep,
  introStep,
  paginationStep,
  searchStep,
  tableStep,
} from "./shared";

export const officesTour: TourStep[] = [
  introStep(
    "<p>دفاتر و شعب مجموعه در کشورهای مختلف در این فهرست مدیریت می‌شوند. دفاتر فعال در صفحه تماس سایت نمایش داده می‌شوند.</p>",
    "مدیریت دفاتر",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن دفتر</b> فرم ساخت دفتر جدید را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  filtersStep(
    "<p>دفاتر را بر اساس <b>وضعیت</b> (فعال/غیرفعال) فیلتر کنید.</p><div class=\"tour-note\">فیلترها و جست‌وجو در آدرس صفحه ذخیره می‌شوند.</div>",
  ),
  searchStep(
    "<p>با تایپ بخشی از <b>شهر</b>، <b>تلفن</b> یا <b>ایمیل</b> دفتر، فهرست پس از مکث کوتاه به‌صورت خودکار فیلتر می‌شود.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک دفتر است: شهر، کشور، اطلاعات تماس، نشان «مرکزی»، ترتیب نمایش، وضعیت و دکمه‌های عملیات.</p>",
  ),
  {
    target: "offices-row-city",
    side: "bottom",
    align: "start",
    title: "شهر و کشور",
    description:
      "<p>نام شهر دفتر و کشور آن نمایش داده می‌شود.</p>",
  },
  {
    target: "offices-row-contact",
    side: "bottom",
    align: "start",
    title: "اطلاعات تماس",
    description:
      "<p>شماره تلفن و ایمیل دفتر که در سایت نمایش داده می‌شوند.</p>",
  },
  {
    target: "offices-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال</b> یعنی دفتر در سایت دیده می‌شود و <b>غیرفعال</b> یعنی از نمایش سایت پنهان است.</p>",
  },
  {
    target: "offices-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر دفتر",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش دفتر</li><li><b>غیرفعال / فعال:</b> تغییر سریع وضعیت نمایش</li><li><b>حذف:</b> حذف دفتر پس از تأیید</li></ul><div class=\"tour-note\">با حذف دفتر، ترجمه‌های آن هم حذف می‌شوند.</div>",
  },
  paginationStep(
    "<p>فهرست ۲۰تایی صفحه‌بندی شده است. با دکمه‌های <b>قبلی</b> و <b>بعدی</b> بین صفحه‌ها جابه‌جا شوید.</p>",
  ),
  finalTourStep(),
];

export const officeNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم دفتر جدیدی می‌سازید: اطلاعات تماس، جایگاه دفتر در فهرست و اطلاعات دفتر (شهر، آدرس و ساعات کاری) در چهار زبان.</p><div class=\"tour-note\">تلفن، ایمیل و متن فارسی شهر، آدرس و ساعات کاری الزامی‌اند.</div>",
    "ساخت دفتر جدید",
  ),
  {
    target: "office-country",
    side: "bottom",
    align: "start",
    title: "کشور",
    description:
      "<p>کشوری که دفتر در آن قرار دارد را از فهرست کشورها انتخاب کنید.</p><div class=\"tour-note\">فهرست کشورها از بخش «کشورها» مدیریت می‌شود.</div>",
  },
  {
    target: "office-phone",
    side: "bottom",
    align: "start",
    title: "تلفن",
    description:
      "<p>شماره تلفن دفتر همراه با کد کشور، مثلاً <b dir=\"ltr\">+98…</b>.</p>",
  },
  {
    target: "office-email",
    side: "bottom",
    align: "start",
    title: "ایمیل",
    description:
      "<p>نشانی ایمیل معتبر دفتر.</p>",
  },
  {
    target: "office-head-office",
    side: "bottom",
    align: "start",
    title: "دفتر مرکزی",
    description:
      "<p>با تیک زدن این گزینه، دفتر به‌عنوان <b>دفتر مرکزی</b> علامت می‌خورد.</p>",
  },
  {
    target: "office-flags",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال:</b> نمایش دفتر در صفحه تماس سایت؛ با برداشتن تیک، دفتر از سایت پنهان می‌شود.</p>",
  },
  {
    target: "office-sort-order",
    side: "top",
    align: "start",
    title: "ترتیب نمایش",
    description:
      "<p>عدد کوچک‌تر زودتر نمایش داده می‌شود؛ برای چیدن دفاتر در صفحه تماس سایت استفاده می‌شود.</p>",
  },
  {
    target: "office-city",
    side: "top",
    align: "start",
    title: "شهر",
    description:
      "<p>نام شهر دفتر را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  {
    target: "office-address",
    side: "top",
    align: "start",
    title: "آدرس",
    description:
      "<p>نشانی کامل دفتر در چهار زبان. متن فارسی آن الزامی است.</p>",
  },
  {
    target: "office-hours",
    side: "top",
    align: "start",
    title: "ساعات کاری",
    description:
      "<p>روزها و ساعت‌های کاری دفتر در چهار زبان، مثلاً «شنبه تا پنجشنبه ۸ تا ۱۷».</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است.</div>",
  },
  formActionsStep(
    "<p><b>ایجاد دفتر</b> فرم را ذخیره می‌کند و به فهرست دفاتر برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p>",
  ),
  finalTourStep(),
];
