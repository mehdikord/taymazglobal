"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { ProductMedia } from "@/types";

type ProductGalleryProps = {
  media: ProductMedia[];
  locale: AppLocale;
  videoLabel: string;
  /** Rendered instead of the gallery when the product has no media. */
  fallback?: ReactNode;
};

export function ProductGallery({ media, locale, videoLabel, fallback = null }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(media.length - 1, 0));
  const active = media[safeIndex] ?? media[0];

  if (!active) return <>{fallback}</>;

  const activeAlt = getLocalizedText(active.alt, locale);
  const activeIsVideo = active.type === "video" && Boolean(active.imageUrl);

  return (
    <div className="space-y-3">
      <div className="pd-frame relative aspect-[4/3] overflow-hidden">
        {active.imageUrl ? (
          activeIsVideo ? (
            <video
              key={active.id}
              src={active.imageUrl}
              controls
              playsInline
              preload="metadata"
              aria-label={activeAlt || videoLabel}
              className="absolute inset-0 size-full bg-black object-contain"
            />
          ) : (
            <Image
              key={active.id}
              src={active.imageUrl}
              alt={activeAlt}
              fill
              priority
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="pd-frame-image object-cover"
            />
          )
        ) : (
          <div className="absolute inset-0" style={{ background: active.gradient }} />
        )}

        {!activeIsVideo ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/40 via-transparent to-transparent" />
        ) : null}

        {activeIsVideo ? (
          <span className="pointer-events-none absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/70 px-3 py-1 text-xs font-extrabold text-white backdrop-blur-md">
            <Play aria-hidden="true" className="size-3 fill-current" />
            {videoLabel}
          </span>
        ) : null}

        {media.length > 1 && (
          <span className="pointer-events-none absolute end-4 top-4 rounded-full bg-brand-navy/60 px-3 py-1 text-xs font-extrabold text-white backdrop-blur-md">
            {safeIndex + 1} / {media.length}
          </span>
        )}

        {!activeIsVideo && activeAlt ? (
          <div className="pointer-events-none absolute bottom-4 start-4 end-4 rounded-xl bg-white/10 p-3 text-sm font-medium text-white backdrop-blur-md">
            {activeAlt}
          </div>
        ) : null}
      </div>

      {media.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
          {media.map((item, index) => {
            const itemAlt = getLocalizedText(item.alt, locale);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "relative size-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all",
                  index === safeIndex
                    ? "border-brand-red shadow-[0_8px_24px_-8px_rgba(252,20,34,0.5)]"
                    : "border-transparent opacity-60 hover:opacity-100",
                )}
                aria-label={itemAlt || `${videoLabel} ${index + 1}`}
                aria-current={index === safeIndex}
              >
                {item.imageUrl ? (
                  item.type === "video" ? (
                    <video
                      src={item.imageUrl}
                      muted
                      playsInline
                      preload="metadata"
                      tabIndex={-1}
                      aria-hidden="true"
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <Image src={item.imageUrl} alt="" fill sizes="80px" className="object-cover" />
                  )
                ) : (
                  <div className="absolute inset-0" style={{ background: item.gradient }} />
                )}
                {item.type === "video" && (
                  <span className="pointer-events-none absolute inset-0 grid place-items-center bg-brand-navy/20">
                    <Play aria-hidden="true" className="size-5 fill-current text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ProductGalleryPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex aspect-[4/3] items-center justify-center rounded-3xl border border-dashed bg-surface text-sm text-muted">
      {label}
    </div>
  );
}
