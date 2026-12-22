import type { TourStep } from "../engine";
import {
  actionsStep,
  finalTourStep,
  formActionsStep,
  introStep,
  tableStep,
} from "./shared";

export const adminsTour: TourStep[] = [
  introStep(
    "<p>مدیرانی که به پنل دسترسی دارند در این فهرست مدیریت می‌شوند. از اینجا مدیر جدید اضافه می‌کنید یا دسترسی مدیران را غیرفعال می‌کنید.</p>",
    "مدیریت مدیران سیستم",
  ),
  actionsStep(
    "<p>دکمه <b>افزودن مدیر</b> فرم ساخت دسترسی جدید به پنل را باز می‌کند.</p><p>کنار آن، دکمه <b>مشاهده راهنما</b> همین تور را دوباره اجرا می‌کند.</p>",
  ),
  tableStep(
    "<p>هر ردیف یک مدیر است: نام، موبایل، ایمیل، وضعیت و دکمه‌های عملیات.</p><div class=\"tour-note\">این صفحه جست‌وجو و فیلتر ندارد و همه مدیران در یک فهرست نمایش داده می‌شوند.</div>",
  ),
  {
    target: "admins-row-name",
    side: "bottom",
    align: "start",
    title: "نام مدیر",
    description:
      "<p>نام و نام خانوادگی مدیر. کنار نام حساب خودتان، نشان <b>شما</b> نمایش داده می‌شود.</p>",
  },
  {
    target: "admins-row-phone",
    side: "bottom",
    align: "start",
    title: "موبایل",
    description:
      "<p>شماره موبایل مدیر که برای ورود به پنل استفاده می‌شود.</p>",
  },
  {
    target: "admins-row-email",
    side: "bottom",
    align: "start",
    title: "ایمیل",
    description:
      "<p>نشانی ایمیل مدیر؛ باید یکتا باشد و در فهرست مدیران نمایش داده می‌شود.</p>",
  },
  {
    target: "admins-row-status",
    side: "bottom",
    align: "start",
    title: "وضعیت دسترسی",
    description:
      "<p><b>فعال</b> یعنی مدیر می‌تواند وارد پنل شود و <b>غیرفعال</b> یعنی امکان ورود ندارد.</p>",
  },
  {
    target: "admins-row-actions",
    side: "bottom",
    align: "start",
    title: "عملیات هر مدیر",
    description:
      "<ul><li><b>ویرایش:</b> باز کردن فرم ویرایش اطلاعات مدیر</li><li><b>غیرفعال‌سازی / فعال‌سازی:</b> تغییر سریع وضعیت دسترسی</li></ul><div class=\"tour-note\">وضعیت حساب خودتان با دکمه خودکار قفل شده و نمی‌توانید حساب جاری را غیرفعال کنید.</div>",
  },
  finalTourStep(),
];

export const adminNewTour: TourStep[] = [
  introStep(
    "<p>در این فرم یک دسترسی جدید به پنل مدیریت می‌سازید: نام، شماره موبایل، ایمیل، رمز عبور و وضعیت فعال بودن.</p><div class=\"tour-note\">نام، موبایل معتبر و رمز عبور حداقل ۸ کاراکتری الزامی‌اند.</div>",
    "افزودن مدیر جدید",
  ),
  {
    target: "admin-name",
    side: "bottom",
    align: "start",
    title: "نام و نام خانوادگی",
    description:
      "<p>نام مدیر که در نوار بالای پنل و کنار پیام‌های او نمایش داده می‌شود.</p>",
  },
  {
    target: "admin-phone",
    side: "bottom",
    align: "start",
    title: "موبایل",
    description:
      "<p>شماره موبایل مدیر (مثلاً <b dir=\"ltr\">+98912xxxxxxx</b>). این شماره یکتا داخل پنل است و مدیر با آن وارد می‌شود.</p>",
  },
  {
    target: "admin-email",
    side: "bottom",
    align: "start",
    title: "ایمیل",
    description:
      "<p>نشانی ایمیل مدیر؛ باید یکتا باشد و در فهرست مدیران نمایش داده می‌شود.</p>",
  },
  {
    target: "admin-password",
    side: "bottom",
    align: "start",
    title: "رمز عبور",
    description:
      "<p>رمز ورود مدیر را انتخاب کنید؛ حداقل <b>۸ کاراکتر</b>. رمز به‌صورت هش‌شده ذخیره می‌شود.</p><div class=\"tour-note\">در حالت ویرایش، این فیلد با برچسب «رمز جدید (اختیاری)» نمایش داده می‌شود و خالی گذاشتن آن رمز فعلی را تغییر نمی‌دهد.</div>",
  },
  {
    target: "admin-active",
    side: "top",
    align: "start",
    title: "وضعیت فعال",
    description:
      "<p>با تیک‌زدن، مدیر بلافاصله می‌تواند وارد پنل شود. با برداشتن تیک، امکان ورود او مسدود می‌شود.</p>",
  },
  formActionsStep(
    "<p><b>افزودن مدیر</b> حساب را می‌سازد و به فهرست مدیران برمی‌گردید. <b>انصراف</b> بدون ذخیره برمی‌گردد.</p><div class=\"tour-note\">اگر موبایل یا ایمیل تکراری باشد، پیام خطا نمایش داده می‌شود.</div>",
  ),
  finalTourStep(),
];
