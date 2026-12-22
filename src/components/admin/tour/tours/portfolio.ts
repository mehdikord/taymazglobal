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

export const portfolioTour: TourStep[] = [
  introStep(
    "<p>پروژه‌ها و نمونه‌کارهای موفق مجموعه در این فهرست قرار دارند. هر نمونه‌کار به یک خدمت مرتبط است و می‌تواند کشور، سال، شاخص‌ها و گالری داشته باشد.</p>",
    "مدیریت نمونه‌کارها",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن نمونه‌کار</b> فرم ساخت نمونه‌کار جدید را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  filtersStep(
    "<p>نمونه‌کارها را بر اساس <b>خدمت</b> مرتبط، <b>ویژه</b> (فقط ویژه یا عادی) و <b>وضعیت</b> (فعال/غیرفعال) فیلتر کنید.</p><div class=\"tour-note\">فیلترها و جست‌وجو در آدرس صفحه ذخیره می‌شوند.</div>",
  ),
  searchStep(
    "<p>با تایپ بخشی از <b>عنوان</b> یا <b>اسلاگ</b> نمونه‌کار، فهرست پس از مکث کوتاه به‌صورت خودکار فیلتر می‌شود.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک نمونه‌کار است: عنوان، خدمت مرتبط، کشور، سال، نشان «ویژه»، وضعیت و دکمه‌های عملیات.</p>",
  ),
  {
    target: "portfolio-row-title",
    side: "bottom",
    align: "start",
    title: "عنوان نمونه‌کار",
    description:
      "<p>عنوان فارسی نمونه‌کار و زیر آن اسلاگ (شناسه لاتین یکتا) نمایش داده می‌شود.</p>",
  },
  {
    target: "portfolio-row-service",
    side: "bottom",
    align: "start",
    title: "خدمت مرتبط",
    description:
      "<p>خدمتی که این نمونه‌کار به آن متصل است. در صفحه آن خدمت، نمونه‌کارهای مرتبط نمایش داده می‌شود.</p>",
  },
  {
    target: "portfolio-row-year",
    side: "bottom",
    align: "start",
    title: "سال اجرا",
    description:
      "<p>سال انجام پروژه؛ برای مرتب‌سازی و نمایش در کارت نمونه‌کار به کار می‌رود.</p>",
  },
  {
    target: "portfolio-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت نمایش",
    description:
      "<p><b>فعال</b> یعنی نمونه‌کار در سایت دیده می‌شود و <b>غیرفعال</b> یعنی از نمایش سایت پنهان است.</p>",
  },
  {
    target: "portfolio-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر نمونه‌کار",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش نمونه‌کار</li><li><b>غیرفعال / فعال:</b> تغییر سریع وضعیت نمایش</li><li><b>حذف:</b> حذف نمونه‌کار پس از تأیید</li></ul><div class=\"tour-note\">با حذف نمونه‌کار، ترجمه‌ها، شاخص‌ها و گالری آن هم حذف می‌شوند.</div>",
  },
  paginationStep(
    "<p>فهرست ۲۰تایی صفحه‌بندی شده است. با دکمه‌های <b>قبلی</b> و <b>بعدی</b> بین صفحه‌ها جابه‌جا شوید.</p>",
  ),
  finalTourStep(),
];

export const portfolioNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم نمونه‌کار جدیدی می‌سازید: اطلاعات پایه، محتوای چهار زبانه (روایت پروژه)، شاخص‌های عددی و گالری تصاویر و ویدیو.</p><div class=\"tour-note\">عنوان فارسی، اسلاگ، خدمت مرتبط و خلاصه‌ی فارسی الزامی‌اند.</div>",
    "ساخت نمونه‌کار جدید",
  ),
  {
    target: "portfolio-slug",
    side: "bottom",
    align: "start",
    title: "اسلاگ",
    description:
      "<p>شناسه یکتای نمونه‌کار در آدرس صفحه؛ فقط حروف کوچک انگلیسی، عدد و خط تیره (مثل <b>chemical-export-2024</b>).</p><div class=\"tour-note\">در حالت ایجاد، اگر اسلاگ خالی باشد با تایپ عنوان انگلیسی به‌صورت خودکار ساخته می‌شود. بعد از ذخیره دیگر قابل تغییر نیست.</div>",
  },
  {
    target: "portfolio-service",
    side: "bottom",
    align: "start",
    title: "خدمت مرتبط",
    description:
      "<p>خدمتی که این نمونه‌کار به آن تعلق دارد الزامی است؛ نمونه‌کار از طریق همین ارتباط در صفحه خدمت نمایش داده می‌شود.</p>",
  },
  {
    target: "portfolio-country",
    side: "bottom",
    align: "start",
    title: "کشور",
    description:
      "<p>کشور محل اجرای پروژه (اختیاری). گزینه <b>بدون کشور</b> را انتخاب کنید تا کشوری ثبت نشود.</p>",
  },
  {
    target: "portfolio-year",
    side: "bottom",
    align: "start",
    title: "سال",
    description:
      "<p>سال اجرای پروژه به میلادی (بین ۱۹۹۰ تا ۲۱۰۰).</p>",
  },
  {
    target: "portfolio-gradient",
    side: "bottom",
    align: "start",
    title: "گرادیان (اختیاری)",
    description:
      "<p>گرادیان CSS برای پس‌زمینه کارت نمونه‌کار؛ مقدارهایی مثل <b>linear-gradient(135deg,#123977,#1c55c0)</b>.</p>",
  },
  {
    target: "portfolio-sort-order",
    side: "bottom",
    align: "start",
    title: "ترتیب نمایش",
    description:
      "<p>عدد کوچک‌تر زودتر نمایش داده می‌شود؛ برای چیدن نمونه‌کارها در فهرست‌های سایت استفاده می‌شود.</p>",
  },
  {
    target: "portfolio-meta",
    side: "bottom",
    align: "start",
    title: "ویژه و فعال",
    description:
      "<ul><li><b>ویژه:</b> نمونه‌کار را در گروه ویژه‌ها قرار می‌دهد</li><li><b>فعال:</b> نمایش نمونه‌کار در سایت؛ با برداشتن تیک از سایت پنهان می‌شود</li></ul>",
  },
  {
    target: "portfolio-title",
    side: "top",
    align: "start",
    title: "عنوان در چهار زبان",
    description:
      "<p>عنوان نمونه‌کار را در چهار زبان وارد کنید. با تب‌های <b>فارسی</b>، <b>English</b>، <b>Türkçe</b> و <b>Русский</b> بین زبان‌ها جابه‌جا شوید.</p><div class=\"tour-note\">متن <b>فارسی الزامی</b> است؛ پر کردن زبان‌های دیگر اختیاری است.</div>",
  },
  {
    target: "portfolio-summary",
    side: "top",
    align: "start",
    title: "خلاصه",
    description:
      "<p>خلاصه کوتاه پروژه که در کارت‌ها و فهرست‌ها نمایش داده می‌شود. متن فارسی آن الزامی است.</p>",
  },
  {
    target: "portfolio-challenge",
    side: "top",
    align: "start",
    title: "چالش",
    description:
      "<p>شرح چالش یا مسئله‌ای که مشتری با آن روبه‌رو بود؛ بخشی از روایت مطالعه موردی در صفحه نمونه‌کار.</p>",
  },
  {
    target: "portfolio-solution",
    side: "top",
    align: "start",
    title: "راه‌حل",
    description:
      "<p>توضیح راه‌حلی که برای رفع چالش ارائه شد.</p>",
  },
  {
    target: "portfolio-outcome",
    side: "top",
    align: "start",
    title: "نتیجه",
    description:
      "<p>نتیجه‌ای که پروژه به همراه داشت؛ در کنار شاخص‌های عددی، تأثیر کار را نشان می‌دهد.</p>",
  },
  {
    target: "portfolio-route",
    side: "top",
    align: "start",
    title: "مسیر ترانزیت",
    description:
      "<p>مسیر حمل یا ترانزیت پروژه (اختیاری)، مثلاً مبدأ تا مقصد.</p>",
  },
  {
    target: "portfolio-metrics",
    side: "top",
    align: "start",
    title: "شاخص‌ها",
    description:
      "<p>نتایج قابل اندازه‌گیری پروژه را به‌صورت شاخص اضافه کنید: با دکمه <b>افزودن شاخص</b> ردیف جدید بسازید، <b>مقدار</b> (مثل <b>1200+</b>) و <b>عنوان شاخص</b> در چهار زبان را وارد کنید.</p><div class=\"tour-note\">هر شاخص دکمه حذف جداگانه دارد و مقدار آن هنگام خروج از فیلد ذخیره می‌شود.</div>",
  },
  {
    target: "portfolio-gallery",
    side: "top",
    align: "start",
    title: "گالری تصاویر و ویدیو",
    description:
      "<p>با کلیک روی کادر <b>افزودن تصویر / ویدیو</b> پنجره انتخاب از کتابخانه رسانه باز می‌شود. حداکثر <b>۱۰</b> تصویر یا ویدیو می‌توانید انتخاب کنید.</p>",
  },
  formActionsStep(
    "<p><b>ایجاد نمونه‌کار</b> فرم را ذخیره می‌کند و به فهرست نمونه‌کارها برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p>",
  ),
  finalTourStep(),
];
