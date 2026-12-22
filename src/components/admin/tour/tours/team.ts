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

export const teamTour: TourStep[] = [
  introStep(
    "<p>اعضای تیم مجموعه در این فهرست مدیریت می‌شوند. هر عضو می‌تواند بخش، تصویر، معرفی‌نامه و لینک لینکدین داشته باشد.</p>",
    "مدیریت اعضای تیم",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن عضو</b> فرم ساخت عضو جدید تیم را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  filtersStep(
    "<p>اعضای تیم را بر اساس <b>بخش</b> (مدیریت ارشد، عملیات، گمرک، فروش، لجستیک) و <b>وضعیت</b> (فعال/غیرفعال) فیلتر کنید.</p><div class=\"tour-note\">فیلترها و جست‌وجو در آدرس صفحه ذخیره می‌شوند.</div>",
  ),
  searchStep(
    "<p>با تایپ بخشی از نام عضو، فهرست پس از مکث کوتاه به‌صورت خودکار فیلتر می‌شود.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک عضو تیم است: تصویر، نام، بخش، ترتیب نمایش، وضعیت و دکمه‌های عملیات.</p>",
  ),
  {
    target: "team-row-name",
    side: "bottom",
    align: "start",
    title: "نام و سمت عضو",
    description:
      "<p>تصویر، نام و سمت فارسی عضو تیم نمایش داده می‌شود.</p>",
  },
  {
    target: "team-row-department",
    side: "bottom",
    align: "start",
    title: "بخش",
    description:
      "<p>بخشی که عضو تیم در آن فعالیت می‌کند؛ برای گروه‌بندی اعضا در سایت استفاده می‌شود.</p>",
  },
  {
    target: "team-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال</b> یعنی عضو در سایت دیده می‌شود و <b>غیرفعال</b> یعنی از نمایش سایت پنهان است.</p>",
  },
  {
    target: "team-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر عضو",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش عضو</li><li><b>غیرفعال / فعال:</b> تغییر سریع وضعیت نمایش</li><li><b>حذف:</b> حذف عضو پس از تأیید</li></ul><div class=\"tour-note\">با حذف عضو، ترجمه‌های او هم حذف می‌شوند.</div>",
  },
  paginationStep(
    "<p>فهرست ۲۰تایی صفحه‌بندی شده است. با دکمه‌های <b>قبلی</b> و <b>بعدی</b> بین صفحه‌ها جابه‌جا شوید.</p>",
  ),
  finalTourStep(),
];

export const teamNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم عضو جدید تیم را می‌سازید: بخش و اطلاعات پایه، تصویر، معرفی در چهار زبان و لینک لینکدین.</p><div class=\"tour-note\">نام، سمت و بیوگرافی در زبان فارسی الزامی‌اند.</div>",
    "ساخت عضو تیم جدید",
  ),
  {
    target: "team-department",
    side: "bottom",
    align: "start",
    title: "بخش",
    description:
      "<p>بخشی که عضو در آن فعالیت می‌کند: <b>مدیریت ارشد</b>، <b>عملیات</b>، <b>گمرک</b>، <b>فروش</b> یا <b>لجستیک</b>.</p>",
  },
  {
    target: "team-linkedin",
    side: "bottom",
    align: "start",
    title: "لینک لینکدین",
    description:
      "<p>نشانی کامل پروفایل لینکدین عضو (اختیاری)، مثلاً <b>https://linkedin.com/in/username</b>.</p>",
  },
  {
    target: "team-sort-order",
    side: "bottom",
    align: "start",
    title: "ترتیب نمایش",
    description:
      "<p>عدد کوچک‌تر زودتر نمایش داده می‌شود؛ برای چیدن اعضا در فهرست‌های سایت استفاده می‌شود.</p>",
  },
  {
    target: "team-active",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال:</b> نمایش عضو در سایت؛ با برداشتن تیک، عضو از سایت پنهان می‌شود.</p>",
  },
  {
    target: "team-image",
    side: "bottom",
    align: "start",
    title: "تصویر عضو",
    description:
      "<p>تصویر پروفایل عضو را انتخاب کنید. با کلیک روی کادر <b>انتخاب تصویر</b> یا دکمه <b>انتخاب از رسانه</b> پنجره کتابخانه رسانه باز می‌شود و می‌توانید یک تصویر انتخاب کنید.</p>",
  },
  {
    target: "team-name",
    side: "top",
    align: "start",
    title: "نام در چهار زبان",
    description:
      "<p>نام و نام خانوادگی عضو را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  {
    target: "team-role",
    side: "top",
    align: "start",
    title: "سمت",
    description:
      "<p>عنوان شغلی عضو در چهار زبان (مثلاً «مدیر عملیات»). متن فارسی آن الزامی است.</p>",
  },
  {
    target: "team-bio",
    side: "top",
    align: "start",
    title: "معرفی‌نامه",
    description:
      "<p>معرفی کوتاه عضو در چهار زبان که در پروفایل او در سایت نمایش داده می‌شود.</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  formActionsStep(
    "<p><b>ایجاد عضو</b> فرم را ذخیره می‌کند و به فهرست اعضای تیم برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p>",
  ),
  finalTourStep(),
];
