import type { TourStep } from "../engine";

/** کلیک روی اولین المان قابل‌مشاهده با data-tour مشخص؛ فقط برای باز کردن مودال/منو استفاده می‌شود. */
export function revealVisibleClick(target: string): void {
  if (typeof document === "undefined") return;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`));
  for (const node of nodes) {
    if (!node.isConnected) continue;
    const style = window.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    node.click();
    return;
  }
}

export function introStep(description: string, title = "این صفحه را بشناسید"): TourStep {
  return {
    target: "page-heading",
    side: "bottom",
    align: "start",
    title,
    description,
  };
}

export function actionsStep(description: string, title = "عملیات اصلی صفحه"): TourStep {
  return {
    target: "page-actions",
    side: "bottom",
    align: "end",
    title,
    description,
  };
}

export function formActionsStep(description: string, title = "ذخیره یا انصراف"): TourStep {
  return {
    target: "form-actions",
    side: "top",
    align: "end",
    title,
    description,
  };
}

export function filtersStep(description: string, title = "فیلترها"): TourStep {
  return {
    target: "list-filters",
    side: "bottom",
    align: "start",
    title,
    description,
  };
}

export function searchStep(description: string, title = "جست‌وجو"): TourStep {
  return {
    target: "list-search",
    side: "bottom",
    align: "start",
    title,
    description,
  };
}

export function tableStep(description: string, title = "فهرست موارد"): TourStep {
  return {
    target: "list-table",
    side: "top",
    align: "start",
    title,
    description,
  };
}

export function paginationStep(description: string, title = "صفحه‌بندی"): TourStep {
  return {
    target: "list-pagination",
    side: "top",
    align: "start",
    title,
    description,
  };
}

export function finalTourStep(extra?: string): TourStep {
  return {
    target: "tour-button",
    side: "bottom",
    align: "end",
    title: "راهنما همیشه در دسترس است",
    description: `<p>هر زمان خواستید دوباره این راهنما را ببینید، روی دکمه <b>مشاهده راهنما</b> کلیک کنید.</p>${
      extra ? `<div class="tour-note">${extra}</div>` : ""
    }`,
  };
}
