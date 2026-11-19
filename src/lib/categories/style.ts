import type { CSSProperties } from "react";

const DEFAULT_GRADIENT = "linear-gradient(135deg,#123977,#1c55c0)";

/**
 * گرادیان دسته‌ها در دیتابیس دو شکل دارد: CSS خام (از فرم ادمین، مثل linear-gradient(...))
 * یا کلاس‌های Tailwind (داده‌ی seed، مثل from-slate-700 to-slate-300). این تابع هر دو را پوشش می‌دهد.
 */
export function categorySwatch(gradient: string | null | undefined): { className: string; style?: CSSProperties } {
  const value = gradient?.trim();
  if (!value) return { className: "", style: { background: DEFAULT_GRADIENT } };
  if (/gradient\(|^#|^rgb|^hsl|^oklch/i.test(value)) return { className: "", style: { background: value } };
  return { className: `bg-gradient-to-br ${value}` };
}
