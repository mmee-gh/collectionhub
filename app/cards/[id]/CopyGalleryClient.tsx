// app/cards/[id]/CopyGalleryClient.tsx
"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Img = { src: string; alt?: string };

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function CopyGalleryClient({
  images,
  className = "",
  thumbSize = 56,
}: {
  images: Img[];
  className?: string;
  thumbSize?: number;
}) {
  const imgs = useMemo(() => (images ?? []).filter((i) => i?.src), [images]);
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(1);

  const has = imgs.length > 0;

  function openAt(i: number) {
    if (!has) return;
    setIdx(Math.min(Math.max(i, 0), imgs.length - 1));
    setZoom(1);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setZoom(1);
  }

  function prev() {
    if (!has) return;
    setIdx((v) => (v - 1 + imgs.length) % imgs.length);
    setZoom(1);
  }

  function next() {
    if (!has) return;
    setIdx((v) => (v + 1) % imgs.length);
    setZoom(1);
  }

  function zoomIn() {
    setZoom((z) => Math.min(4, Math.round((z + 0.25) * 100) / 100));
  }

  function zoomOut() {
    setZoom((z) => Math.max(1, Math.round((z - 0.25) * 100) / 100));
  }

  function resetZoom() {
    setZoom(1);
  }

  useEffect(() => {
    if (!open) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-" || e.key === "_") zoomOut();
      if (e.key === "0") resetZoom();
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, has, imgs.length]);

  if (!has) {
    return <div className={cx("text-xs text-slate-500", className)}>No images</div>;
  }

  return (
    <>
      <div className={cx("flex flex-wrap items-center gap-2", className)}>
        {imgs.slice(0, 6).map((im, i) => (
          <button
            key={im.src + i}
            type="button"
            onClick={() => openAt(i)}
            className={cx(
              "relative overflow-hidden rounded-md border border-slate-200 bg-slate-50",
              "shadow-sm hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            )}
            style={{ width: thumbSize, height: thumbSize }}
            aria-label={`Open image ${i + 1} of ${imgs.length}`}
          >
            <Image
              src={im.src}
              alt={im.alt ?? "Card image"}
              fill
              sizes={`${thumbSize}px`}
              className="object-cover"
            />
          </button>
        ))}

        {imgs.length > 6 ? (
          <button
            type="button"
            onClick={() => openAt(0)}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >
            +{imgs.length - 6} more
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.currentTarget === e.target) close();
          }}
        >
          <div className="relative w-full max-w-6xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <div className="text-sm font-medium text-slate-900">
                Image {idx + 1} of {imgs.length}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={zoom <= 1}
                  className={cx(
                    "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm",
                    "hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-white"
                  )}
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={zoom >= 4}
                  className={cx(
                    "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm",
                    "hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-white"
                  )}
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={resetZoom}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={close}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="relative flex h-[70vh] w-full items-center justify-center overflow-hidden bg-slate-950">
              <button
                type="button"
                onClick={prev}
                className={cx(
                  "absolute left-3 top-1/2 -translate-y-1/2",
                  "rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-900 shadow hover:bg-white"
                )}
                aria-label="Previous image"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={next}
                className={cx(
                  "absolute right-3 top-1/2 -translate-y-1/2",
                  "rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-900 shadow hover:bg-white"
                )}
                aria-label="Next image"
              >
                ›
              </button>

              <div
                className="relative h-full w-full"
                onDoubleClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
              >
                <Image
                  src={imgs[idx].src}
                  alt={imgs[idx].alt ?? "Card image"}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "center",
                    transition: "transform 120ms ease-out",
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
              <div className="text-xs text-slate-600">
                Keys: ←/→ to cycle, +/- to zoom, 0 to reset, Esc to close
              </div>

              <div className="flex items-center gap-2 overflow-auto">
                {imgs.map((im, i) => (
                  <button
                    key={im.src + i}
                    type="button"
                    onClick={() => {
                      setIdx(i);
                      setZoom(1);
                    }}
                    className={cx(
                      "relative h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-slate-50",
                      i === idx ? "border-emerald-500 ring-2 ring-emerald-500" : "border-slate-200"
                    )}
                    aria-label={`Go to image ${i + 1}`}
                  >
                    <Image src={im.src} alt={im.alt ?? "Thumb"} fill sizes="40px" className="object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
