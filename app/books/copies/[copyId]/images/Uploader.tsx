// app/books/copies/[copyId]/images/Uploader.tsx
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function formatBytes(n: number) {
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

type Picked = {
  file: File;
  url: string;
  key: string;
};

export default function Uploader({ copyId }: { copyId: number }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [label, setLabel] = useState("");
  const [picked, setPicked] = useState<Picked[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const totalBytes = useMemo(
    () => picked.reduce((sum, p) => sum + (p.file.size || 0), 0),
    [picked]
  );

  useEffect(() => {
    return () => {
      for (const p of picked) URL.revokeObjectURL(p.url);
    };
  }, [picked]);

  function addFiles(files: FileList | File[]) {
    const list = Array.from(files);
    const onlyImages = list.filter((f) => (f.type || "").startsWith("image/"));

    if (onlyImages.length === 0) {
      setError("Pick at least one image.");
      return;
    }

    setError(null);

    setPicked((prev) => {
      const next = [...prev];
      for (const f of onlyImages) {
        const key = `${f.name}-${f.size}-${f.lastModified}`;
        if (next.some((x) => x.key === key)) continue;
        next.push({ file: f, url: URL.createObjectURL(f), key });
      }
      return next;
    });
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;
    addFiles(e.target.files);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeOne(key: string) {
    setPicked((prev) => {
      const item = prev.find((p) => p.key === key);
      if (item) URL.revokeObjectURL(item.url);
      return prev.filter((p) => p.key !== key);
    });
  }

  function clearAll() {
    setPicked((prev) => {
      for (const p of prev) URL.revokeObjectURL(p.url);
      return [];
    });
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (picked.length === 0) {
      setError("Pick at least one image.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      if (label.trim()) fd.set("label", label.trim());
      for (const p of picked) fd.append("files", p.file);

      const res = await fetch(`/api/books/copies/${copyId}/images`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error || `Upload failed (${res.status})`);
      }

      setLabel("");
      clearAll();
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="block">
        <span className="text-sm font-medium text-slate-800">Label</span>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="cover, title page, signature, spine, etc."
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </label>

      <div>
        <span className="text-sm font-medium text-slate-800">Images</span>

        <div
          className={cx(
            "mt-2 rounded-2xl border border-dashed bg-white p-4 shadow-sm",
            dragOver ? "border-emerald-500 ring-2 ring-emerald-500/50" : "border-slate-300"
          )}
          onDragEnter={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragOver(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragOver(false);
            if (e.dataTransfer?.files) addFiles(e.dataTransfer.files);
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-700">
              Drag and drop images here, or choose files.
              <div className="mt-1 text-xs text-slate-500">
                Saved under /public/uploads/books and tracked in SQLite.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
              >
                Choose Files
              </button>

              <button
                type="button"
                onClick={clearAll}
                disabled={picked.length === 0 || busy}
                className={cx(
                  "rounded-md border px-3 py-2 text-sm font-medium shadow-sm",
                  picked.length === 0 || busy
                    ? "border-slate-200 bg-white text-slate-400"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                )}
              >
                Clear
              </button>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={onFileChange}
              className="hidden"
            />
          </div>

          {picked.length > 0 ? (
            <>
              <div className="mt-3 text-xs text-slate-600">
                Selected: {picked.length} · {formatBytes(totalBytes)}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {picked.map((p) => (
                  <div
                    key={p.key}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="aspect-[4/3] bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.file.name} className="h-full w-full object-contain" />
                    </div>
                    <div className="flex items-start justify-between gap-2 p-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-slate-800">
                          {p.file.name}
                        </div>
                        <div className="text-[11px] text-slate-500">{formatBytes(p.file.size)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeOne(p.key)}
                        disabled={busy}
                        className={cx(
                          "rounded-md border px-2 py-1 text-[11px] font-medium shadow-sm",
                          busy
                            ? "border-slate-200 bg-white text-slate-400"
                            : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                        )}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={busy || picked.length === 0}
          className={cx(
            "rounded-md px-4 py-2 text-sm font-semibold text-white shadow-sm",
            busy || picked.length === 0 ? "bg-emerald-400" : "bg-emerald-600 hover:bg-emerald-700"
          )}
        >
          {busy ? "Uploading..." : "Upload"}
        </button>
      </div>
    </form>
  );
}
