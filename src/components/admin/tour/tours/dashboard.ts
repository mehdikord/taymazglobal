import type { TourStep } from "../engine";
import { actionsStep, finalTourStep, introStep, revealVisibleClick } from "./shared";

const openMobileMenu = () => revealVisibleClick("shell-menu-toggle");

export const dashboardTour: TourStep[] = [
  introStep(
    "<p>این صفحه نمای کلی پنل مدیریت است: وضعیت سفارش‌ها، درخواست‌های جدید و آخرین فعالیت‌های سایت.</p><p>در این راهنما ابتدا بخش‌های ثابت پنل (منو و نوار بالا) و سپس بخش‌های همین داشبورد را می‌بینید.</p>",
    "به پیشخوان خوش آمدید",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن محصول</b> شما را مستقیم به فرم ایجاد محصول جدید می‌برد.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> قرار دارد که همین تور را هر زمان دوباره اجرا می‌کند.</p>",
  ),
  {
    target: "shell-logo",
    side: "left",
    align: "start",
    title: "لوگوی پنل",
    description:
      "<p>در ابتدای منوی کناری، نام <b>تایماز گلوبال</b> و برچسب «پنل مدیریت» نمایش داده می‌شود.</p>",
  },
  {
    target: "shell-menu-toggle",
    side: "bottom",
    align: "end",
    modal: true,
    title: "دکمه منوی موبایل",
    description:
      "<p>در نمایشگرهای کوچک، منوی کناری پنهان است و با این دکمه به‌صورت کشویی از کنار صفحه باز می‌شود.</p><div class=\"tour-note\">در ادامه، منو را از همین دکمه باز می‌کنیم تا گروه‌های آن را ببینید.</div>",
  },
  {
    target: "shell-nav",
    side: "left",
    align: "start",
    modal: true,
    reveal: openMobileMenu,
    title: "منوی اصلی پنل",
    description:
      "<p>همه بخش‌های پنل در چهار گروه سازمان‌دهی شده‌اند. بخشی که در آن هستید با رنگ قرمز مشخص می‌شود.</p><p>در قدم‌های بعدی هر گروه را مرور می‌کنیم.</p>",
  },
  {
    target: "shell-nav-group-0",
    side: "left",
    align: "start",
    modal: true,
    title: "گروه «پیشخوان»",
    description:
      "<ul><li><b>داشبورد:</b> همین صفحه؛ خلاصه وضعیت سایت.</li><li><b>کامپوننت‌ها:</b> نمایش نمونه‌ی اجزای رابط کاربری پنل (دکمه‌ها، فرم‌ها، جدول‌ها و…).</li></ul>",
  },
  {
    target: "shell-nav-group-1",
    side: "left",
    align: "start",
    modal: true,
    title: "گروه «مدیریت محتوا»",
    description:
      "<p>محتوای سایت از این بخش‌ها مدیریت می‌شود:</p><ul><li><b>رسانه:</b> تصاویر، ویدیوها و فایل‌های PDF</li><li><b>خدمات</b>، <b>محصولات</b>، <b>دسته‌بندی‌ها</b> و <b>نمونه‌کارها</b></li><li><b>تیم</b>، <b>دفاتر</b>، <b>کشورها</b> و <b>تگ‌ها</b></li></ul>",
  },
  {
    target: "shell-nav-group-2",
    side: "left",
    align: "start",
    modal: true,
    title: "گروه «درخواست‌ها»",
    description:
      "<p>درخواست‌هایی که از فرم‌های سایت ثبت می‌شوند اینجا جمع می‌شوند:</p><ul><li><b>پیام‌های تماس</b> و <b>درخواست مشاوره</b> (هر دو در صفحه «لیدها» با دو زبانه جدا هستند)</li><li><b>سفارش‌ها:</b> سفارش‌های ثبت‌شده مشتریان</li></ul>",
  },
  {
    target: "shell-nav-group-3",
    side: "left",
    align: "start",
    modal: true,
    title: "گروه «سیستم»",
    description:
      "<ul><li><b>مدیران:</b> افزودن، ویرایش و فعال/غیرفعال‌کردن کاربران پنل</li><li><b>تنظیمات:</b> نام سایت، اطلاعات تماس و شبکه‌های اجتماعی</li><li><b>حساب:</b> تغییر رمز عبور خودتان</li></ul>",
  },
  {
    target: "shell-title",
    side: "bottom",
    align: "start",
    title: "نوار بالای پنل",
    description:
      "<p>عنوان «پنل مدیریت محتوا» در سمت راست نوار بالا نمایش داده می‌شود.</p>",
  },
  {
    target: "shell-view-site",
    side: "bottom",
    align: "end",
    title: "مشاهده سایت",
    description:
      "<p>سایت را در زبانه جدید (نسخه فارسی) باز می‌کند تا نتیجه تغییرات را همان‌جا ببینید.</p><div class=\"tour-note\">تغییرات ذخیره‌شده بلافاصله در سایت اعمال می‌شوند.</div>",
  },
  {
    target: "shell-account",
    side: "bottom",
    align: "end",
    title: "حساب کاربری شما",
    description:
      "<p>نام و شماره موبایل مدیری که با آن وارد شده‌اید اینجا دیده می‌شود.</p><p>برای تغییر رمز عبور، از منوی «سیستم ← حساب» استفاده کنید.</p>",
  },
  {
    target: "shell-logout",
    side: "bottom",
    align: "end",
    title: "خروج از حساب",
    description:
      "<p>نشست شما را می‌بندد و از پنل خارج می‌شوید. برای ورود دوباره باید نام کاربری و رمز را وارد کنید.</p>",
  },
  {
    target: "dashboard-stats",
    side: "bottom",
    align: "start",
    title: "کارت‌های آماری",
    description:
      "<p>پنج شاخص کلیدی در یک نگاه:</p><ul><li><b>کل سفارش‌ها</b> و <b>سفارش‌های فعال</b> (همه به‌جز تکمیل‌شده و لغوشده)</li><li><b>درخواست مشاوره جدید</b> و <b>پیام جدید</b> (با وضعیت «جدید»)</li><li><b>محصولات فعال</b></li></ul>",
  },
  {
    target: "dashboard-chart",
    side: "bottom",
    align: "start",
    title: "نمودار سفارش‌های ۳۰ روز اخیر",
    description:
      "<p>هر ستون تعداد سفارش‌های ثبت‌شده در یک روز را نشان می‌دهد. با نگه‌داشتن نشانگر روی هر ستون، تاریخ و تعداد همان روز نمایش داده می‌شود.</p><div class=\"tour-note\">ستون‌های خاکستری روزهای بدون سفارش هستند.</div>",
  },
  {
    target: "dashboard-quick-actions",
    side: "bottom",
    align: "start",
    title: "اکشن‌های سریع",
    description:
      "<p>میان‌برهایی برای کارهای پرتکرار: <b>افزودن محصول</b>، <b>افزودن خدمت</b> و <b>مشاهده درخواست‌ها</b>.</p>",
  },
  {
    target: "dashboard-recent-orders",
    side: "bottom",
    align: "start",
    title: "آخرین سفارش‌ها",
    description:
      "<p>۵ سفارش آخر با شماره، تاریخ و وضعیت. لینک <b>مشاهده همه</b> به فهرست کامل سفارش‌ها می‌رود.</p>",
  },
  {
    target: "dashboard-recent-inquiries",
    side: "bottom",
    align: "start",
    title: "آخرین درخواست‌های مشاوره",
    description:
      "<p>۵ درخواست استعلام آخر که از فرم‌های سایت ثبت شده‌اند. برای بررسی کامل به «درخواست‌ها ← درخواست مشاوره» بروید.</p>",
  },
  {
    target: "dashboard-recent-messages",
    side: "bottom",
    align: "start",
    title: "آخرین پیام‌ها",
    description:
      "<p>۵ پیام تماس آخر با نام فرستنده، موضوع و وضعیت. برای بررسی کامل به «درخواست‌ها ← پیام‌های تماس» بروید.</p>",
  },
  finalTourStep(
    "راهنمای کوتاه هر صفحه دیگر پنل (محصولات، سفارش‌ها، رسانه و…) را هم از دکمه «مشاهده راهنما» در همان صفحه ببینید.",
  ),
];
