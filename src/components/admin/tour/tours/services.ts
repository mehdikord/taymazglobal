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

export const servicesTour: TourStep[] = [
  introStep(
    "<p>خدمات صادراتی و تجاری مجموعه در این فهرست قرار دارند. از اینجا خدمت جدید می‌سازید، وضعیت نمایش آن را تغییر می‌دهید یا آن را ویرایش می‌کنید.</p>",
    "مدیریت خدمات",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن خدمت</b> فرم ساخت خدمت جدید را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  filtersStep(
    "<p>خدمات را بر اساس <b>وضعیت</b> (فعال/غیرفعال) و <b>ویژه</b> (فقط ویژه یا عادی) فیلتر کنید.</p><div class=\"tour-note\">فیلترها و جست‌وجو در آدرس صفحه ذخیره می‌شوند.</div>",
  ),
  searchStep(
    "<p>با تایپ بخشی از <b>عنوان</b> یا <b>اسلاگ</b> خدمت، فهرست پس از مکث کوتاه به‌صورت خودکار فیلتر می‌شود.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک خدمت است: تصویر شاخص، عنوان و اسلاگ، نشان «ویژه»، ترتیب نمایش، وضعیت و دکمه‌های عملیات.</p>",
  ),
  {
    target: "services-row-title",
    side: "bottom",
    align: "start",
    title: "عنوان خدمت",
    description:
      "<p>عنوان فارسی خدمت و زیر آن اسلاگ (شناسه لاتین یکتا) نمایش داده می‌شود.</p>",
  },
  {
    target: "services-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال</b> یعنی خدمت در سایت دیده می‌شود و <b>غیرفعال</b> یعنی از نمایش سایت پنهان است.</p>",
  },
  {
    target: "services-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر خدمت",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش خدمت</li><li><b>غیرفعال / فعال:</b> تغییر سریع وضعیت نمایش</li><li><b>حذف:</b> حذف خدمت پس از تأیید</li></ul><div class=\"tour-note\">اگر نمونه‌کاری به این خدمت متصل باشد، حذف مسدود می‌شود؛ در این صورت خدمت را غیرفعال کنید.</div>",
  },
  paginationStep(
    "<p>فهرست ۲۰تایی صفحه‌بندی شده است. با دکمه‌های <b>قبلی</b> و <b>بعدی</b> بین صفحه‌ها جابه‌جا شوید.</p>",
  ),
  finalTourStep(),
];

export const serviceNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم خدمت جدیدی می‌سازید: اطلاعات پایه، محتوای چهار زبانه، مزایا و مراحل، پرسش‌های متداول و ارتباط با کشورها و تگ‌ها.</p><div class=\"tour-note\">عنوان فارسی، اسلاگ و محتوای فارسی خلاصه و توضیحات الزامی‌اند.</div>",
    "ساخت خدمت جدید",
  ),
  {
    target: "service-slug",
    side: "bottom",
    align: "start",
    title: "اسلاگ",
    description:
      "<p>شناسه یکتای خدمت در آدرس صفحه؛ فقط حروف کوچک انگلیسی، عدد و خط تیره (مثل <b>export-consulting</b>).</p><div class=\"tour-note\">در حالت ایجاد، اگر اسلاگ خالی باشد با تایپ عنوان انگلیسی به‌صورت خودکار ساخته می‌شود. بعد از ذخیره دیگر قابل تغییر نیست.</div>",
  },
  {
    target: "service-icon",
    side: "bottom",
    align: "start",
    title: "آیکون خدمت",
    description:
      "<p>آیکون نمایشی خدمت در سایت را انتخاب کنید؛ گزینه‌هایی مثل کشتی (حمل دریایی)، بسته (محموله)، سپر (ایمنی و اعتبار)، کامیون (حمل زمینی) و… .</p>",
  },
  {
    target: "service-sort-order",
    side: "bottom",
    align: "start",
    title: "ترتیب نمایش",
    description:
      "<p>عدد کوچک‌تر زودتر نمایش داده می‌شود؛ برای چیدن خدمات در فهرست‌های سایت استفاده می‌شود.</p>",
  },
  {
    target: "service-flags",
    side: "bottom",
    align: "end",
    title: "ویژه و فعال",
    description:
      "<ul><li><b>ویژه:</b> خدمت را در گروه خدمات ویژه قرار می‌دهد</li><li><b>فعال:</b> نمایش خدمت در سایت؛ با برداشتن تیک، خدمت از سایت پنهان می‌شود</li></ul>",
  },
  {
    target: "service-title",
    side: "top",
    align: "start",
    title: "عنوان در چهار زبان",
    description:
      "<p>عنوان خدمت را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  {
    target: "service-summary",
    side: "top",
    align: "start",
    title: "خلاصه",
    description:
      "<p>یک یا دو جمله کوتاه درباره خدمت که در کارت‌ها و فهرست‌ها نمایش داده می‌شود.</p>",
  },
  {
    target: "service-description",
    side: "top",
    align: "start",
    title: "توضیحات کامل",
    description:
      "<p>معرفی کامل خدمت که در صفحه جزئیات خدمت نمایش داده می‌شود.</p>",
  },
  {
    target: "service-benefits",
    side: "top",
    align: "start",
    title: "مزایا",
    description:
      "<p>مزایای خدمت را به‌صورت فهرست وارد کنید. هر مورد در چهار زبان نوشته می‌شود؛ با دکمه افزودن، مورد جدید بسازید و با حذف، موردی را بردارید.</p>",
  },
  {
    target: "service-steps",
    side: "top",
    align: "start",
    title: "مراحل",
    description:
      "<p>مراحل انجام خدمت را به‌ترتیب وارد کنید. هر مرحله مثل مزایا در چهار زبان نوشته می‌شود و می‌توانید موارد را اضافه یا حذف کنید.</p>",
  },
  {
    target: "service-faq",
    side: "top",
    align: "start",
    title: "پرسش‌های متداول",
    description:
      "<p>با دکمه <b>افزودن پرسش</b> یک جفت پرسش و پاسخ بسازید و هر دو را در چهار زبان وارد کنید. هر پرسش امکان حذف جداگانه دارد.</p>",
  },
  {
    target: "service-countries",
    side: "top",
    align: "start",
    title: "کشورهای تحت پوشش",
    description:
      "<p>کشورهایی که این خدمت در آن‌ها ارائه می‌شود را با تیک انتخاب کنید.</p><div class=\"tour-note\">فهرست کشورها از بخش «کشورها» مدیریت می‌شود؛ کشورهای غیرفعال در این فهرست دیده نمی‌شوند.</div>",
  },
  {
    target: "service-tags",
    side: "top",
    align: "start",
    title: "تگ‌ها",
    description:
      "<p>تگ‌های مرتبط با خدمت را انتخاب کنید؛ در جست‌وجو و فیلترهای سایت استفاده می‌شوند.</p>",
  },
  formActionsStep(
    "<p><b>ایجاد خدمت</b> فرم را ذخیره می‌کند و به فهرست خدمات برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p><div class=\"tour-note\">اگر فیلد الزامی خالی باشد، پیام خطا زیر همان فیلد نمایش داده می‌شود.</div>",
  ),
  finalTourStep(),
];
