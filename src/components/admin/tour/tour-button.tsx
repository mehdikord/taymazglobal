"use client";

import { Compass } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import "driver.js/dist/driver.css";
import "./tour.css";

import { startTour } from "./engine";
import { TOURS, type TourKey } from "./tours";

type TourButtonProps = {
  tour: TourKey;
};

export function TourButton({ tour }: TourButtonProps) {
  const busyRef = useRef(false);
  const [starting, setStarting] = useState(false);

  async function handleClick() {
    if (busyRef.current) return;
    busyRef.current = true;
    setStarting(true);

    try {
      await startTour(TOURS[tour]);
    } catch {
      toast.error("نمایش راهنما ممکن نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      busyRef.current = false;
      setStarting(false);
    }
  }

  return (
    <button
      type="button"
      data-tour="tour-button"
      onClick={handleClick}
      aria-busy={starting}
      aria-label="مشاهده راهنمای این صفحه"
      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white transition-[filter,transform] duration-200 hover:brightness-[1.08] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2F62E6]/30 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50"
      style={{
        background: "linear-gradient(135deg, #5B8DF6, #2F62E6)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,.28), 0 8px 20px -10px rgba(47,98,230,.85)",
      }}
    >
      <Compass className="size-4 shrink-0" aria-hidden="true" />
      مشاهده راهنما
    </button>
  );
}
