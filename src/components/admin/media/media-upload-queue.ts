"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  fetchMediaStatuses,
  type MediaItemClient,
  type MediaStatusClient,
} from "@/components/admin/media/helpers";
import {
  MAX_UPLOAD_CONCURRENCY,
  MIME_TO_EXTENSION,
  fileTypeForMime,
  maxSizeForType,
  maxSizeLabelFa,
  type MediaTypeValue,
} from "@/lib/media/constants";

export type UploadStage = "queued" | "uploading" | "optimizing" | "done" | "error";

export type UploadQueueItem = {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  mimeType: string;
  type: MediaTypeValue | "other";
  folderId: string | null;
  previewUrl: string | null;
  progress: number;
  stage: UploadStage;
  error: string | null;
  media: MediaItemClient | null;
};

type UploadTask = {
  file: File;
  folderId: string | null;
  previewUrl: string | null;
};

type UploadResponse = {
  ok: boolean;
  data?: { url: string; media: MediaItemClient };
  error?: { message?: string };
};

export type MediaUploadQueueOptions = {
  allowedTypes?: readonly MediaTypeValue[];
  onUploaded?: (media: MediaItemClient) => void;
  onOptimized?: (media: MediaItemClient) => void;
};

export type MediaUploadQueue = {
  items: UploadQueueItem[];
  addFiles: (files: File[], options?: { folderId?: string | null }) => void;
  removeItem: (id: string) => void;
  retryItem: (id: string) => void;
  clearFinished: () => void;
  queuedCount: number;
  uploadingCount: number;
  optimizingCount: number;
  doneCount: number;
  errorCount: number;
  activeCount: number;
  overallProgress: number;
  isBusy: boolean;
};

class UploadAbortedError extends Error {
  constructor() {
    super("upload_aborted");
    this.name = "UploadAbortedError";
  }
}

function inferMimeType(file: File): string {
  const declared = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  if (declared === "image/jpg" || declared === "image/pjpeg") return "image/jpeg";
  if (declared && fileTypeForMime(declared)) return declared;

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ext) return declared;
  for (const [mime, candidateExt] of Object.entries(MIME_TO_EXTENSION)) {
    if (candidateExt === ext || (candidateExt === "jpg" && ext === "jpeg")) return mime;
  }
  return declared;
}

const ALL_UPLOAD_TYPES: readonly MediaTypeValue[] = ["image", "video", "pdf"];
const FILE_TYPE_LABELS: Record<MediaTypeValue, string> = {
  image: "تصویر",
  video: "ویدیو",
  pdf: "PDF",
  other: "فایل",
};

function validateFile(
  file: File,
  allowedTypes?: readonly MediaTypeValue[],
): { mimeType: string; type: MediaTypeValue } | { error: string; type: MediaTypeValue | "other" } {
  const mimeType = inferMimeType(file);
  const type = fileTypeForMime(mimeType);
  if (!type) {
    return { error: "فرمت فایل پشتیبانی نمی‌شود. فقط تصویر، ویدیو و PDF مجاز است.", type: "other" };
  }
  const allowed = allowedTypes && allowedTypes.length > 0 ? allowedTypes : ALL_UPLOAD_TYPES;
  if (!allowed.includes(type)) {
    const labels = allowed.map((item) => FILE_TYPE_LABELS[item]).join(" یا ");
    return { error: `فقط ${labels} قابل آپلود است.`, type };
  }
  if (file.size <= 0) {
    return { error: "فایل انتخاب‌شده خالی است.", type };
  }
  if (file.size > maxSizeForType(type)) {
    return { error: `حجم فایل نباید بیشتر از ${maxSizeLabelFa(type)} باشد.`, type };
  }
  return { mimeType, type };
}

function createItemId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function uploadFileWithProgress(
  file: File,
  folderId: string | null,
  options: { signal?: AbortSignal; onProgress?: (percent: number) => void } = {},
): Promise<{ url: string; media: MediaItemClient }> {
  return new Promise((resolve, reject) => {
    if (options.signal?.aborted) {
      reject(new UploadAbortedError());
      return;
    }

    const xhr = new XMLHttpRequest();
    const onAbort = () => xhr.abort();
    options.signal?.addEventListener("abort", onAbort, { once: true });

    const cleanup = () => {
      options.signal?.removeEventListener("abort", onAbort);
    };

    const form = new FormData();
    form.append("file", file);
    if (folderId) form.append("mediaFolderId", folderId);

    xhr.open("POST", "/admins/api/uploads");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        options.onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };
    xhr.onload = () => {
      cleanup();
      let parsed: UploadResponse | null = null;
      try {
        parsed = JSON.parse(xhr.responseText) as UploadResponse;
      } catch {
        parsed = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && parsed?.ok && parsed.data?.media) {
        resolve(parsed.data);
        return;
      }

      let message =
        xhr.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : xhr.status === 413
            ? "حجم فایل بیش از حد مجاز است."
            : "آپلود فایل ناموفق بود.";
      if (parsed?.error?.message && xhr.status !== 401) {
        message = parsed.error.message;
      }
      reject(new Error(message));
    };
    xhr.onerror = () => {
      cleanup();
      reject(new Error("خطا در ارتباط با سرور."));
    };
    xhr.onabort = () => {
      cleanup();
      reject(new UploadAbortedError());
    };
    xhr.send(form);
  });
}

/**
 * صف آپلود هم‌زمان فایل‌ها با نمایش پیشرفت هر فایل و پیگیری وضعیت بهینه‌سازی پس‌زمینه.
 * چند فایل به‌صورت موازی (با سقف MAX_UPLOAD_CONCURRENCY) آپلود می‌شوند.
 */
export function useMediaUploadQueue(options: MediaUploadQueueOptions = {}): MediaUploadQueue {
  const [items, setItems] = useState<UploadQueueItem[]>([]);
  const itemsRef = useRef<UploadQueueItem[]>([]);
  const pendingRef = useRef<string[]>([]);
  const activeRef = useRef<Map<string, AbortController>>(new Map());
  const tasksRef = useRef<Map<string, UploadTask>>(new Map());
  const mountedRef = useRef(true);
  const allowedTypesRef = useRef(options.allowedTypes);
  const onUploadedRef = useRef(options.onUploaded);
  const onOptimizedRef = useRef(options.onOptimized);
  const startItemRef = useRef<(id: string) => void>(() => undefined);
  const pumpRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    allowedTypesRef.current = options.allowedTypes;
    onUploadedRef.current = options.onUploaded;
    onOptimizedRef.current = options.onOptimized;
  }, [options.allowedTypes, options.onUploaded, options.onOptimized]);

  const updateItem = useCallback((id: string, patch: Partial<UploadQueueItem>) => {
    if (!mountedRef.current) return;
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  useEffect(() => {
    const startItem = (id: string) => {
      const task = tasksRef.current.get(id);
      if (!task) return;

      const controller = new AbortController();
      activeRef.current.set(id, controller);
      updateItem(id, { stage: "uploading", progress: 0, error: null });

      void (async () => {
        try {
          const result = await uploadFileWithProgress(task.file, task.folderId, {
            signal: controller.signal,
            onProgress: (percent) => updateItem(id, { progress: percent }),
          });
          const status = result.media.optimizationStatus;
          const needsOptimization =
            result.media.type === "image" && (status === "pending" || status === "processing");
          updateItem(id, {
            stage: needsOptimization ? "optimizing" : "done",
            progress: 100,
            media: result.media,
          });
          onUploadedRef.current?.(result.media);
        } catch (error) {
          if (error instanceof UploadAbortedError) return;
          updateItem(id, {
            stage: "error",
            error: error instanceof Error ? error.message : "آپلود فایل ناموفق بود.",
          });
        } finally {
          activeRef.current.delete(id);
          pumpRef.current();
        }
      })();
    };

    const pump = () => {
      while (activeRef.current.size < MAX_UPLOAD_CONCURRENCY && pendingRef.current.length > 0) {
        const nextId = pendingRef.current.shift();
        if (!nextId) break;
        if (!tasksRef.current.has(nextId) || activeRef.current.has(nextId)) continue;
        startItemRef.current(nextId);
      }
    };

    startItemRef.current = startItem;
    pumpRef.current = pump;
  }, [updateItem]);

  // آزادسازی منابع هنگام بسته‌شدن پنجره/صفحه: آپلودهای در جریان لغو و URLهای موقت آزاد می‌شوند.
  useEffect(() => {
    mountedRef.current = true;
    const activeControllers = activeRef.current;
    const tasks = tasksRef.current;
    return () => {
      mountedRef.current = false;
      for (const controller of activeControllers.values()) controller.abort();
      activeControllers.clear();
      pendingRef.current = [];
      for (const task of tasks.values()) {
        if (task.previewUrl) URL.revokeObjectURL(task.previewUrl);
      }
      tasks.clear();
    };
  }, []);

  const addFiles = useCallback((files: File[], addOptions: { folderId?: string | null } = {}) => {
    const list = Array.from(files);
    if (list.length === 0) return;

    const folderId = addOptions.folderId ?? null;
    const created: UploadQueueItem[] = [];
    const queuedIds: string[] = [];

    for (const file of list) {
      const id = createItemId();
      const validation = validateFile(file, allowedTypesRef.current);

      if ("error" in validation) {
        created.push({
          id,
          file,
          name: file.name || "فایل بدون نام",
          sizeBytes: file.size,
          mimeType: file.type || "application/octet-stream",
          type: validation.type,
          folderId,
          previewUrl: null,
          progress: 0,
          stage: "error",
          error: validation.error,
          media: null,
        });
        continue;
      }

      const previewUrl =
        validation.type === "image" || validation.type === "video" ? URL.createObjectURL(file) : null;
      tasksRef.current.set(id, { file, folderId, previewUrl });
      queuedIds.push(id);
      created.push({
        id,
        file,
        name: file.name || "فایل بدون نام",
        sizeBytes: file.size,
        mimeType: validation.mimeType,
        type: validation.type,
        folderId,
        previewUrl,
        progress: 0,
        stage: "queued",
        error: null,
        media: null,
      });
    }

    setItems((prev) => [...prev, ...created]);
    if (queuedIds.length > 0) {
      pendingRef.current.push(...queuedIds);
      pumpRef.current();
    }
  }, []);

  const removeItem = useCallback((id: string) => {
    const controller = activeRef.current.get(id);
    if (controller) {
      controller.abort();
      activeRef.current.delete(id);
    }
    pendingRef.current = pendingRef.current.filter((pendingId) => pendingId !== id);
    const task = tasksRef.current.get(id);
    if (task?.previewUrl) URL.revokeObjectURL(task.previewUrl);
    tasksRef.current.delete(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const retryItem = useCallback((id: string) => {
    const existing = itemsRef.current.find((item) => item.id === id);
    if (!existing || existing.stage !== "error") return;

    const validation = validateFile(existing.file, allowedTypesRef.current);
    if ("error" in validation) {
      updateItem(id, { error: validation.error });
      return;
    }

    if (!tasksRef.current.has(id)) {
      const previewUrl =
        validation.type === "image" || validation.type === "video"
          ? URL.createObjectURL(existing.file)
          : null;
      tasksRef.current.set(id, { file: existing.file, folderId: existing.folderId, previewUrl });
      updateItem(id, { previewUrl });
    }
    updateItem(id, {
      stage: "queued",
      progress: 0,
      error: null,
      mimeType: validation.mimeType,
      type: validation.type,
    });
    pendingRef.current.push(id);
    pumpRef.current();
  }, [updateItem]);

  const clearFinished = useCallback(() => {
    const removedIds = new Set<string>();
    for (const item of itemsRef.current) {
      if (item.stage !== "done" && item.stage !== "error") continue;
      removedIds.add(item.id);
      const task = tasksRef.current.get(item.id);
      if (task?.previewUrl) URL.revokeObjectURL(task.previewUrl);
      tasksRef.current.delete(item.id);
    }
    if (removedIds.size === 0) return;
    setItems((prev) => prev.filter((item) => !removedIds.has(item.id)));
  }, []);

  const optimizingIdsKey = items
    .filter((item) => item.stage === "optimizing" && item.media)
    .map((item) => item.media?.id ?? "")
    .filter(Boolean)
    .join(",");

  useEffect(() => {
    if (!optimizingIdsKey) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const ids = optimizingIdsKey.split(",");

    const poll = async () => {
      const response = await fetchMediaStatuses(ids);
      if (cancelled) return;

      if (response.ok && response.data) {
        const statusMap = new Map<string, MediaStatusClient>(
          response.data.items.map((status) => [status.id, status]),
        );

        const completed: Array<{ id: string; media: MediaItemClient }> = [];
        for (const item of itemsRef.current) {
          if (item.stage !== "optimizing" || !item.media) continue;
          const status = statusMap.get(item.media.id);
          if (!status) continue;
          if (status.optimizationStatus !== "ready" && status.optimizationStatus !== "failed") continue;
          completed.push({ id: item.id, media: { ...item.media, ...status } });
        }

        if (completed.length > 0) {
          const updatedById = new Map(completed.map((entry) => [entry.id, entry.media]));
          setItems((prev) =>
            prev.map((item) => {
              const updated = updatedById.get(item.id);
              return updated ? { ...item, stage: "done" as const, media: updated } : item;
            }),
          );
          for (const entry of completed) {
            onOptimizedRef.current?.(entry.media);
          }
          const stillOptimizing = itemsRef.current.some(
            (item) => item.stage === "optimizing" && !updatedById.has(item.id),
          );
          if (!stillOptimizing) return;
        }
      }

      if (!cancelled) {
        timer = setTimeout(poll, response.ok ? 1200 : 3000);
      }
    };

    timer = setTimeout(poll, 1000);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [optimizingIdsKey]);

  const queuedCount = items.filter((item) => item.stage === "queued").length;
  const uploadingCount = items.filter((item) => item.stage === "uploading").length;
  const optimizingCount = items.filter((item) => item.stage === "optimizing").length;
  const doneCount = items.filter((item) => item.stage === "done").length;
  const errorCount = items.filter((item) => item.stage === "error").length;
  const activeCount = queuedCount + uploadingCount + optimizingCount;
  const overallProgress =
    items.length === 0
      ? 0
      : Math.round(
          items.reduce((sum, item) => {
            if (item.stage === "done" || item.stage === "optimizing") return sum + 100;
            if (item.stage === "uploading") return sum + item.progress;
            return sum;
          }, 0) / items.length,
        );

  return {
    items,
    addFiles,
    removeItem,
    retryItem,
    clearFinished,
    queuedCount,
    uploadingCount,
    optimizingCount,
    doneCount,
    errorCount,
    activeCount,
    overallProgress,
    isBusy: activeCount > 0,
  };
}
