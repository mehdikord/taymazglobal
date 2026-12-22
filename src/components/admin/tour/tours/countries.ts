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

export const countriesTour: TourStep[] = [
  introStep(
    "<p>کشورهای هدف بازار در این فهرست مدیریت می‌شوند. این کشورها در خدمات، نمونه‌کارها و دفاتر قابل انتخاب‌اند.</p>",
    "مدیریت کشورها",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن کشور</b> فرم ساخت کشور جدید را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  filtersStep(
    "<p>کشورها را بر اساس <b>وضعیت</b> (فعال/غیرفعال) فیلتر کنید.</p><div class=\"tour-note\">فیلترها و جست‌وجو در آدرس صفحه ذخیره می‌شوند.</div>",
  ),
  searchStep(
    "<p>با تایپ بخشی از <b>نام</b> یا <b>کد</b> کشور، فهرست پس از مکث کوتاه به‌صورت خودکار فیلتر می‌شود.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک کشور است: کد ISO، نام، منطقه، ترتیب نمایش، وضعیت و دکمه‌های عملیات.</p>",
  ),
  {
    target: "countries-row-code",
    side: "bottom",
    align: "start",
    title: "کد ISO",
    description:
      "<p>کد دوحرفی بین‌المللی کشور (مثل <b>IR</b>، <b>TR</b>) که شناسه یکتای کشور است.</p>",
  },
  {
    target: "countries-row-name",
    side: "bottom",
    align: "start",
    title: "نام کشور",
    description:
      "<p>نام فارسی کشور و در صورت وجود، نام انگلیسی آن نمایش داده می‌شود.</p>",
  },
  {
    target: "countries-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال</b> یعنی کشور در فرم‌های عمومی سایت قابل انتخاب است و <b>غیرفعال</b> یعنی در آن فرم‌ها نمایش داده نمی‌شود.</p>",
  },
  {
    target: "countries-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر کشور",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش کشور</li><li><b>غیرفعال / فعال:</b> تغییر سریع وضعیت نمایش</li><li><b>حذف:</b> حذف کشور پس از تأیید</li></ul><div class=\"tour-note\">اگر کشور در خدمات، نمونه‌کارها یا دفاتر استفاده شده باشد، حذف مسدود می‌شود؛ در این صورت کشور را غیرفعال کنید.</div>",
  },
  paginationStep(
    "<p>فهرست ۲۰تایی صفحه‌بندی شده است. با دکمه‌های <b>قبلی</b> و <b>بعدی</b> بین صفحه‌ها جابه‌جا شوید.</p>",
  ),
  finalTourStep(),
];

export const countryNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم کشور جدیدی می‌سازید: کد ISO، ترتیب نمایش و نام و منطقه در چهار زبان.</p><div class=\"tour-note\">کد ISO و نام فارسی الزامی‌اند.</div>",
    "ساخت کشور جدید",
  ),
  {
    target: "country-code",
    side: "bottom",
    align: "start",
    title: "کد ISO",
    description:
      "<p>کد دوحرفی بین‌المللی کشور؛ فقط دو حرف لاتین (مثل <b>IR</b> برای ایران، <b>TR</b> برای ترکیه).</p><div class=\"tour-note\">کد کشور یکتاست و بعد از ذخیره قابل تغییر نیست.</div>",
  },
  {
    target: "country-sort-order",
    side: "bottom",
    align: "start",
    title: "ترتیب نمایش",
    description:
      "<p>عدد کوچک‌تر زودتر نمایش داده می‌شود؛ برای چیدن کشورها در فهرست‌های سایت استفاده می‌شود.</p>",
  },
  {
    target: "country-name",
    side: "top",
    align: "start",
    title: "نام کشور در چهار زبان",
    description:
      "<p>نام کشور را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">نام <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  {
    target: "country-region",
    side: "top",
    align: "start",
    title: "منطقه",
    description:
      "<p>نام منطقه جغرافیایی کشور (اختیاری) در چهار زبان؛ مثلاً خاورمیانه، اروپا، آسیای میانه.</p>",
  },
  {
    target: "country-active",
    side: "top",
    align: "start",
    title: "کشور فعال",
    description:
      "<p>با تیک‌زدن، کشور در فرم‌های عمومی سایت (خدمات، نمونه‌کارها و دفاتر) قابل انتخاب است.</p><div class=\"tour-note\">کشورهای غیرفعال در فرم‌های عمومی نمایش داده نمی‌شوند.</div>",
  },
  formActionsStep(
    "<p><b>ایجاد کشور</b> فرم را ذخیره می‌کند و به فهرست کشورها برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p>",
  ),
  finalTourStep(),
];
