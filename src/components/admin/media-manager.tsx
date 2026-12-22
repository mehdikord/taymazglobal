"use client";

import { ImageOff, ImagePlus, Play, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import {
  MediaPickerDialog,
  type PickedMediaItem,
} from "@/components/admin/media/media-picker-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export type MediaManagerItem = {
  path: string;
  type: "image" | "video";
};

type MediaManagerAllowedType = MediaManagerItem["type"];

const IMAGE_ALLOWED_TYPES = ["image"] as const;
const GALLERY_ALLOWED_TYPES = ["image", "video"] as const;

type MediaManagerCommonProps = {
  label?: string;
  folder?: string;
  maxItems?: number;
  allowedTypes?: readonly MediaManagerAllowedType[];
  tour?: string;
};

type MediaManagerProps = MediaManagerCommonProps &
  (
    | {
        mode?: "path";
        value: string[];
        onChange: (paths: string[]) => void;
      }
    | {
        mode: "typed";
        value: MediaManagerItem[];
        onChange: (items: MediaManagerItem[]) => void;
      }
  );

export function MediaManager(props: MediaManagerProps) {
  const { label, maxItems = 10, tour } = props;
  const allowedTypes =
    props.allowedTypes ??
    (props.mode === "typed" ? GALLERY_ALLOWED_TYPES : IMAGE_ALLOWED_TYPES);
  const [pickerOpen, setPickerOpen] = useState(false);

  const entries: MediaManagerItem[] =
    props.mode === "typed"
      ? props.value
      : props.value.map((path) => ({ path, type: "image" as const }));
  const canAdd = entries.length < maxItems;

  function emit(next: MediaManagerItem[]) {
    if (props.mode === "typed") props.onChange(next);
    else props.onChange(next.map((item) => item.path));
  }

  function resolveType(type: PickedMediaItem["type"] | undefined): MediaManagerAllowedType {
    if (type === "video") return "video";
    if (type === "image") return "image";
    return allowedTypes.includes("image") ? "image" : "video";
  }

  function handlePicked(paths: string[], picked?: PickedMediaItem[]) {
    const pickedTypes = new Map((picked ?? []).map((item) => [item.path, item.type]));
    const byPath = new Map(entries.map((item) => [item.path, item]));
    const next: MediaManagerItem[] = [];

    for (const path of paths) {
      if (next.length >= maxItems) {
        toast.warning(`حداکثر ${maxItems} فایل می‌توانید انتخاب کنید.`);
        break;
      }
      if (next.some((item) => item.path === path)) continue;
      const existing = byPath.get(path);
      next.push({
        path,
        type: existing?.type ?? resolveType(pickedTypes.get(path)),
      });
    }

    if (
      next.length !== entries.length ||
      next.some((item, index) => item.path !== entries[index]?.path || item.type !== entries[index]?.type)
    ) {
      emit(next);
    }
  }

  function remove(path: string) {
    emit(entries.filter((item) => item.path !== path));
  }

  return (
    <div className="flex flex-col gap-3" data-tour={tour}>
      {label ? (
        <div className="flex items-center justify-between">
          <Label className="text-sm font-bold text-slate-700">{label}</Label>
          <span className="text-xs font-medium text-slate-400">
            {entries.length}/{maxItems}
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {entries.map((item) => (
          <div
            key={item.path}
            className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          >
            <MediaThumb item={item} />

            {item.type === "video" ? (
              <>
                <span className="pointer-events-none absolute inset-0 grid place-items-center">
                  <span className="grid size-9 place-items-center rounded-full bg-black/45 text-white shadow-sm backdrop-blur-sm">
                    <Play aria-hidden="true" className="ms-0.5 size-4 fill-current" />
                  </span>
                </span>
                <span className="pointer-events-none absolute start-1.5 top-1.5 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                  ویدیو
                </span>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => remove(item.path)}
              aria-label={`حذف ${item.type === "video" ? "ویدیو" : "تصویر"}`}
              className="absolute end-1.5 top-1.5 grid size-8 place-items-center rounded-lg bg-white/90 text-slate-600 opacity-100 shadow-sm transition hover:bg-red-50 hover:text-brand-red sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}

        {canAdd ? (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-brand-red/40 hover:text-brand-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red/40"
          >
            <div className="flex flex-col items-center gap-1">
              <ImagePlus className="size-5" aria-hidden="true" />
              <span className="text-[11px] font-bold">
                {allowedTypes.includes("video") ? "افزودن تصویر / ویدیو" : "انتخاب از رسانه"}
              </span>
            </div>
          </button>
        ) : null}
      </div>

      {entries.length > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => emit([])}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          حذف همه
        </Button>
      ) : null}

      <MediaPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        mode="multiple"
        seedPaths={entries.map((item) => item.path)}
        seedItems={entries}
        allowedTypes={allowedTypes}
        maxItems={maxItems}
        onConfirm={handlePicked}
      />
    </div>
  );
}

function MediaThumb({ item }: { item: MediaManagerItem }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="grid size-full place-items-center bg-gradient-to-br from-slate-100 to-slate-50 text-slate-300">
        <ImageOff className="size-7" aria-hidden="true" />
      </span>
    );
  }

  if (item.type === "video") {
    return (
      <video
        src={item.path}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-hidden="true"
        className="size-full object-cover"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <Image
      src={item.path}
      alt=""
      fill
      unoptimized
      sizes="(max-width: 768px) 50vw, 20vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}
