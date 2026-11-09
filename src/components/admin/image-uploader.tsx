"use client";

import { useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Uploads images as soon as they're picked (POST /api/admin/uploads) and keeps the
 * resulting URLs in hidden inputs named `name`, in display order. The first image is
 * the cover. Removed images are deleted from storage when the form is saved.
 */
export function ImageUploader({
  name,
  folder,
  initial = [],
  max = 1,
  label,
  hint,
  error,
}: {
  name: string;
  folder: "companies" | "cars";
  initial?: string[];
  max?: number;
  label: string;
  hint?: string;
  error?: string;
}) {
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [urls, setUrls] = useState<string[]>(initial.filter(Boolean));
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const single = max === 1;
  const canAdd = single || urls.length + uploading < max;

  async function upload(file: File): Promise<string | null> {
    if (!ACCEPT.split(",").includes(file.type)) {
      setUploadError(`${file.name}: use a JPG, PNG, WebP or AVIF image.`);
      return null;
    }
    if (file.size > MAX_BYTES) {
      setUploadError(`${file.name} is larger than 4 MB.`);
      return null;
    }
    const body = new FormData();
    body.set("file", file);
    body.set("folder", folder);
    try {
      const res = await fetch("/api/admin/uploads", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setUploadError(json.error ?? "Upload failed. Try again.");
        return null;
      }
      return json.url;
    } catch {
      setUploadError("Upload failed. Check your connection and try again.");
      return null;
    }
  }

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setUploadError(null);
    const room = single ? 1 : Math.max(0, max - urls.length);
    const files = Array.from(list).slice(0, room);
    if (!single && list.length > room) setUploadError(`Only ${max} photos allowed.`);
    setUploading((n) => n + files.length);
    await Promise.all(
      files.map(async (file) => {
        const url = await upload(file);
        setUploading((n) => n - 1);
        if (url) setUrls((current) => (single ? [url] : [...current, url]));
      }),
    );
    if (fileInput.current) fileInput.current.value = "";
  }

  function move(index: number, delta: number) {
    setUrls((current) => {
      const next = [...current];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  const shownError = uploadError ?? error;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>

      {/* Hidden inputs carry the URLs into the form submission. */}
      {urls.length ? (
        urls.map((url) => <input key={url} type="hidden" name={name} value={url} />)
      ) : single ? (
        <input type="hidden" name={name} value="" />
      ) : null}

      <div className={cn("grid gap-3", single ? "grid-cols-[8rem]" : "grid-cols-2 sm:grid-cols-4")}>
        {urls.map((url, index) => (
          <div
            key={url}
            className={cn(
              "group border-border bg-surface-muted relative overflow-hidden rounded-xl border",
              single ? "aspect-square" : "aspect-[4/3]",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="size-full object-cover" />
            {!single && index === 0 ? (
              <span className="bg-surface/90 absolute top-1.5 left-1.5 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium">
                <Star className="fill-accent text-accent size-3" aria-hidden />
                Cover
              </span>
            ) : null}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1">
              {!single ? (
                <div className="flex gap-1">
                  <IconButton
                    label="Move left"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                  >
                    <ChevronLeft className="size-4" />
                  </IconButton>
                  <IconButton
                    label="Move right"
                    onClick={() => move(index, 1)}
                    disabled={index === urls.length - 1}
                  >
                    <ChevronRight className="size-4" />
                  </IconButton>
                </div>
              ) : (
                <span />
              )}
              <IconButton
                label="Remove image"
                onClick={() => setUrls((current) => current.filter((u) => u !== url))}
              >
                <X className="size-4" />
              </IconButton>
            </div>
          </div>
        ))}

        {Array.from({ length: uploading }, (_, i) => (
          <div
            key={`uploading-${i}`}
            className={cn(
              "border-border bg-surface-muted text-muted-foreground grid place-items-center rounded-xl border",
              single ? "aspect-square" : "aspect-[4/3]",
            )}
          >
            <Loader2 className="size-5 animate-spin" aria-label="Uploading" />
          </div>
        ))}

        {canAdd && !(single && (urls.length || uploading)) ? (
          <label
            htmlFor={inputId}
            className={cn(
              "border-border text-muted-foreground hover:border-primary hover:text-primary flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-center text-xs font-medium transition-colors",
              single ? "aspect-square" : "aspect-[4/3]",
            )}
          >
            <ImagePlus className="size-6" aria-hidden />
            {single ? "Upload" : "Add photos"}
          </label>
        ) : null}
      </div>

      <input
        ref={fileInput}
        id={inputId}
        type="file"
        accept={ACCEPT}
        multiple={!single}
        className="sr-only"
        onChange={(e) => onFiles(e.target.files)}
      />
      {single && urls.length ? (
        <label htmlFor={inputId} className="text-primary w-fit cursor-pointer text-xs font-medium">
          Replace
        </label>
      ) : null}
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
      {shownError ? <p className="text-danger text-xs">{shownError}</p> : null}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="bg-surface/90 text-foreground hover:bg-surface grid size-7 place-items-center rounded-lg shadow-sm disabled:opacity-40"
    >
      {children}
    </button>
  );
}
