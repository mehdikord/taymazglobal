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

export const tagsTour: TourStep[] = [
  introStep(
    "<p>تگ‌ها برای دسته‌بندی و جست‌وجوی محصولات و خدمات در سایت استفاده می‌شوند و در فرم محصول و خدمت قابل انتخاب‌اند.</p>",
    "مدیریت تگ‌ها",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن تگ</b> فرم ساخت تگ جدید را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  filtersStep(
    "<p>تگ‌ها را بر اساس <b>وضعیت</b> (فعال/غیرفعال) فیلتر کنید.</p><div class=\"tour-note\">فیلترها و جست‌وجو در آدرس صفحه ذخیره می‌شوند.</div>",
  ),
  searchStep(
    "<p>با تایپ بخشی از <b>نام</b> یا <b>اسلاگ</b> تگ، فهرست پس از مکث کوتاه به‌صورت خودکار فیلتر می‌شود.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک تگ است: اسلاگ، نام، وضعیت و دکمه‌های عملیات.</p>",
  ),
  {
    target: "tags-row-slug",
    side: "bottom",
    align: "start",
    title: "اسلاگ",
    description:
      "<p>شناسه لاتین یکتای تگ که برای جست‌وجوی محصولات و خدمات استفاده می‌شود.</p>",
  },
  {
    target: "tags-row-name",
    side: "bottom",
    align: "start",
    title: "نام تگ",
    description:
      "<p>نام فارسی تگ و در صورت وجود، نام انگلیسی آن در پرانتز نمایش داده می‌شود.</p>",
  },
  {
    target: "tags-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال</b> یعنی تگ در فرم‌های عمومی قابل انتخاب است و <b>غیرفعال</b> یعنی در آن فرم‌ها نمایش داده نمی‌شود.</p>",
  },
  {
    target: "tags-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر تگ",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش تگ</li><li><b>غیرفعال / فعال:</b> تغییر سریع وضعیت نمایش</li><li><b>حذف:</b> حذف تگ پس از تأیید</li></ul><div class=\"tour-note\">اگر تگ به محصولات یا خدمات متصل باشد، حذف مسدود می‌شود؛ در این صورت آن را غیرفعال کنید.</div>",
  },
  paginationStep(
    "<p>فهرست ۲۰تایی صفحه‌بندی شده است. با دکمه‌های <b>قبلی</b> و <b>بعدی</b> بین صفحه‌ها جابه‌جا شوید.</p>",
  ),
  finalTourStep(),
];

export const tagNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم تگ جدیدی می‌سازید: اسلاگ یکتا، نام در چهار زبان و وضعیت نمایش.</p><div class=\"tour-note\">اسلاگ و نام فارسی الزامی‌اند.</div>",
    "ساخت تگ جدید",
  ),
  {
    target: "tag-slug",
    side: "bottom",
    align: "start",
    title: "اسلاگ",
    description:
      "<p>شناسه لاتین یکتای تگ؛ فقط حروف کوچک انگلیسی، عدد و خط تیره (مثل <b>export-consulting</b>).</p><div class=\"tour-note\">بعد از ذخیره دیگر قابل تغییر نیست.</div>",
  },
  {
    target: "tag-name",
    side: "top",
    align: "start",
    title: "نام تگ در چهار زبان",
    description:
      "<p>نام تگ را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">نام <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  {
    target: "tag-active",
    side: "top",
    align: "start",
    title: "تگ فعال",
    description:
      "<p>با تیک‌زدن، تگ در فرم‌های عمومی سایت قابل انتخاب است.</p><div class=\"tour-note\">تگ‌های غیرفعال در فرم‌های عمومی نمایش داده نمی‌شوند.</div>",
  },
  formActionsStep(
    "<p><b>ایجاد تگ</b> فرم را ذخیره می‌کند و به فهرست تگ‌ها برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p>",
  ),
  finalTourStep(),
];
