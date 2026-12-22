import type { Alignment, Config, DriveStep, Driver, PopoverDOM, Side } from "driver.js";

export type TourStep = {
  /** مقدار خصیصه data-tour="..." روی المان هدف */
  target: string;
  title: string;
  description: string;
  side?: Side;
  align?: Alignment;
  /**
   * قدم داخل یک مودال/شیت است یا برای دیده‌شدن ممکن است به باز شدن منوی موبایل نیاز داشته باشد.
   * موتور قبل از رفتن به قدم‌های غیرمودالی، مودال‌های باز را می‌بندد.
   */
  modal?: boolean;
  /** تنها اکشن‌های مجاز: باز کردن مودال/منو یا جابه‌جایی تب. هرگز نباید داده‌ای را تغییر دهد. */
  reveal?: () => void | Promise<void>;
};

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function isElementVisible(element: Element | null | undefined): element is HTMLElement {
  if (!(element instanceof HTMLElement)) return false;
  if (!element.isConnected) return false;

  const closedModal = element.closest<HTMLElement>('[data-admin-modal][data-state="closed"]');
  if (closedModal) return false;

  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden") return false;

  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/** اولین المان قابل‌مشاهده با data-tour مشخص را برمی‌گرداند (در صورت تکرار، نسخه قابل‌مشاهده برنده است). */
export function findVisibleTourTarget(target: string): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const nodes = document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`);
  for (const node of Array.from(nodes)) {
    if (isElementVisible(node)) return node;
  }
  return null;
}

function getOpenAdminModals(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-admin-modal]")).filter((modal) => {
    if (modal.getAttribute("data-state") === "closed") return false;
    return isElementVisible(modal);
  });
}

function closeAdminModals(): void {
  // از آخرین مودال باز شروع می‌کنیم تا مودال‌های تودرتو هم بسته شوند.
  for (const modal of getOpenAdminModals().reverse()) {
    const closeButton = modal.querySelector<HTMLElement>("[data-admin-modal-close]");
    closeButton?.click();
  }
}

async function waitForNoAdminModals(timeout = 900): Promise<void> {
  const startedAt = Date.now();
  while (getOpenAdminModals().length > 0) {
    if (Date.now() - startedAt >= timeout) return;
    await delay(30);
  }
}

async function waitForTarget(target: string, timeout = 1600): Promise<HTMLElement | null> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeout) {
    const element = findVisibleTourTarget(target);
    if (element) return element;
    await delay(40);
  }
  return findVisibleTourTarget(target);
}

async function prepareStep(step: TourStep): Promise<HTMLElement | null> {
  if (step.modal) {
    let target = findVisibleTourTarget(step.target);

    if (!target) {
      // اگر مودال دیگری باز است، ابتدا آن را می‌بندیم و سپس مودال همین قدم را باز می‌کنیم.
      if (getOpenAdminModals().length > 0) {
        closeAdminModals();
        await waitForNoAdminModals(600);
      }

      if (step.reveal) {
        await step.reveal();
        target = await waitForTarget(step.target);
        if (target) {
          // اجازه می‌دهیم انیمیشن باز شدن مودال/شیت تمام شود تا موقعیت پاپ‌اور درست محاسبه شود.
          await delay(180);
        }
      }
    }

    return target ?? waitForTarget(step.target, 200);
  }

  if (getOpenAdminModals().length > 0) {
    closeAdminModals();
    await waitForNoAdminModals();
  }

  let target = findVisibleTourTarget(step.target);
  if (!target && step.reveal) {
    await step.reveal();
    target = await waitForTarget(step.target);
  }

  return target;
}

type ActiveTour = {
  destroy: () => void;
};

let activeTour: ActiveTour | null = null;
let starting = false;

export async function startTour(sourceSteps: TourStep[]): Promise<void> {
  if (typeof window === "undefined" || activeTour || starting) return;

  const steps = sourceSteps.filter(
    (step) => step.modal || typeof step.reveal === "function" || findVisibleTourTarget(step.target) !== null,
  );
  if (steps.length === 0) return;

  starting = true;

  try {
    const { driver: createDriver } = await import("driver.js");
    if (activeTour) return;

    let currentIndex = 0;
    let firstTarget: HTMLElement | null = null;

    while (currentIndex < steps.length) {
      firstTarget = await prepareStep(steps[currentIndex]);
      if (firstTarget) break;
      currentIndex += 1;
    }

    if (!firstTarget) return;

    const resolvedTargets = new Map<number, Element>();
    resolvedTargets.set(currentIndex, firstTarget);

    let driverInstance: Driver | null = null;
    let finished = false;
    let busy = false;

    const totalSteps = steps.length;

    function teardown(): void {
      if (finished && activeTour === null) {
        // فقط برای جلوگیری از اجرای دوباره پاک‌سازی
      }
      activeTour = null;
      window.removeEventListener("keydown", handleKeydown, true);
    }

    function finish(): void {
      if (finished) return;
      finished = true;
      closeAdminModals();
      try {
        driverInstance?.destroy();
      } catch {
        // اگر درایور قبلاً بسته شده باشد، فقط پاک‌سازی نهایی را انجام می‌دهیم.
      }
      teardown();
    }

    async function navigate(direction: 1 | -1): Promise<void> {
      if (busy || finished || !driverInstance) return;
      busy = true;

      try {
        let candidate = currentIndex + direction;

        while (candidate >= 0 && candidate < steps.length) {
          const target = await prepareStep(steps[candidate]);
          if (target) {
            resolvedTargets.set(candidate, target);
            currentIndex = candidate;
            if (!finished && driverInstance) {
              driverInstance.moveTo(candidate);
            }
            return;
          }
          candidate += direction;
        }

        if (direction === 1) {
          finish();
        }
      } finally {
        busy = false;
      }
    }

    function handleKeydown(event: KeyboardEvent): void {
      if (finished || !driverInstance?.isActive()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        finish();
        return;
      }

      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const activeElement = document.activeElement;
      if (
        activeElement instanceof HTMLElement &&
        activeElement.matches('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }

      // در چیدمان راست‌به‌چپ، فلش چپ به معنای «بعدی» و فلش راست به معنای «قبلی» است.
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        void navigate(1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        void navigate(-1);
      }
    }

    function handlePopoverRender(popover: PopoverDOM, opts: { index?: number }): void {
      const index = typeof opts.index === "number" ? opts.index : currentIndex;
      popover.wrapper.classList.add("admin-tour");
      popover.wrapper.setAttribute("dir", "rtl");
      popover.wrapper.setAttribute("lang", "fa");
      popover.title.setAttribute("dir", "rtl");
      popover.description.setAttribute("dir", "rtl");
      popover.closeButton.setAttribute("aria-label", "بستن راهنما");
      popover.closeButton.setAttribute("title", "بستن راهنما");
      popover.progress.textContent = `مرحله ${toPersianDigits(index + 1)} از ${toPersianDigits(totalSteps)}`;
    }

    const driverSteps: DriveStep[] = steps.map((step, index) => ({
      element: () => {
        const cached = resolvedTargets.get(index);
        if (cached && isElementVisible(cached)) return cached;
        const fresh = findVisibleTourTarget(step.target);
        if (fresh) {
          resolvedTargets.set(index, fresh);
          return fresh;
        }
        return cached ?? document.body;
      },
      popover: {
        title: step.title,
        description: step.description,
        side: step.side ?? "bottom",
        align: step.align ?? "start",
      },
    }));

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const config: Config = {
      steps: driverSteps,
      animate: !prefersReducedMotion,
      duration: prefersReducedMotion ? 0 : 260,
      smoothScroll: !prefersReducedMotion,
      allowClose: true,
      allowScroll: true,
      allowKeyboardControl: false,
      disableActiveInteraction: true,
      overlayClickBehavior: "close",
      overlayColor: "#0a2452",
      overlayOpacity: 0.58,
      stagePadding: 8,
      stageRadius: 14,
      popoverOffset: 14,
      showProgress: true,
      progressText: "مرحله {{current}} از {{total}}",
      nextBtnText: "بعدی",
      prevBtnText: "قبلی",
      doneBtnText: "پایان",
      closeBtnLabel: "بستن راهنما",
      showButtons: ["next", "previous", "close"],
      onNextClick: () => {
        void navigate(1);
      },
      onPrevClick: () => {
        void navigate(-1);
      },
      onDoneClick: () => {
        finish();
      },
      onPopoverRender: (popover, opts) => {
        handlePopoverRender(popover, { index: opts.index });
      },
      onDestroyed: () => {
        finished = true;
        closeAdminModals();
        teardown();
      },
    };

    const driver = createDriver(config);
    driverInstance = driver;
    activeTour = { destroy: finish };
    window.addEventListener("keydown", handleKeydown, true);
    driver.drive(currentIndex);
  } finally {
    starting = false;
  }
}
