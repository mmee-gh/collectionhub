// app/lens/page.tsx
"use client";

import { useMemo, useRef, useState } from "react";

type LensResponse = {
  visual_matches?: Array<{
    position?: number;
    title?: string;
    link?: string;
    source?: string;
    thumbnail?: string;
  }>;
  knowledge_graph?: {
    title?: string;
    type?: string;
    description?: string;
    website?: string;
  };
  error?: string;
  detail?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function LensPage() {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [searching, setSearching] = useState(false);

  const [raw, setRaw] = useState<LensResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const matches = useMemo(() => raw?.visual_matches ?? [], [raw]);

  async function uploadSelectedFile() {
    setErr(null);
    setRaw(null);
    setImageUrl("");

    const file = fileRef.current?.files?.[0];
    if (!file) {
      setErr("Select a file first.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);

      const r = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await r.json()) as { url?: string; error?: string; detail?: string };

      if (!r.ok || !data.url) {
        setErr(data.error || "Upload failed.");
        return;
      }

      setImageUrl(data.url);
    } catch (e: any) {
      setErr(e?.message || "Upload error.");
    } finally {
      setUploading(false);
    }
  }

  async function runLens(url: string) {
    setErr(null);
    setRaw(null);

    const u = url.trim();
    if (!u) {
      setErr("Missing image URL.");
      return;
    }

    setSearching(true);
    try {
      const r = await fetch("/api/lens", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imageUrl: u }),
      });

      const data = (await r.json()) as LensResponse;

      if (!r.ok) {
        setErr(data?.error || "SerpAPI request failed.");
        setRaw(data);
        return;
      }

      setRaw(data);
    } catch (e: any) {
      setErr(e?.message || "Network error.");
    } finally {
      setSearching(false);
    }
  }

  async function uploadThenSearch() {
    await uploadSelectedFile();
    // uploadSelectedFile sets imageUrl asynchronously; read from the input file flow instead:
    // easiest: re-read the URL after a microtask tick
    setTimeout(() => {
      if (imageUrl.trim()) runLens(imageUrl.trim());
    }, 0);
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="text-xl font-semibold">Lens test</h1>

      <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-medium text-neutral-700">Upload image</div>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="block w-full text-sm"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFileName(f?.name || "");
              setErr(null);
              setRaw(null);
              setImageUrl("");
            }}
          />

          <button
            type="button"
            onClick={uploadSelectedFile}
            disabled={uploading || searching}
            className={cx(
              "rounded-xl px-4 py-3 text-sm font-semibold",
              uploading || searching
                ? "cursor-not-allowed bg-neutral-200 text-neutral-600"
                : "bg-neutral-900 text-white hover:bg-neutral-800"
            )}
          >
            {uploading ? "Uploading…" : "Upload"}
          </button>

          <button
            type="button"
            onClick={async () => {
              await uploadSelectedFile();
              // wait for state update; if you want zero-flake behavior, call /api/lens inside uploadSelectedFile after you get the URL
              // (left client-side here for clarity)
              setTimeout(() => {
                if (imageUrl.trim()) runLens(imageUrl.trim());
              }, 0);
            }}
            disabled={uploading || searching}
            className={cx(
              "rounded-xl px-4 py-3 text-sm font-semibold",
              uploading || searching
                ? "cursor-not-allowed bg-neutral-200 text-neutral-600"
                : "bg-blue-700 text-white hover:bg-blue-600"
            )}
          >
            {searching ? "Searching…" : "Upload + Search"}
          </button>
        </div>

        {fileName ? <div className="mt-2 text-xs text-neutral-600">{fileName}</div> : null}

        {err ? <div className="mt-3 text-sm text-red-600">{err}</div> : null}

        {imageUrl ? (
          <div className="mt-4">
            <div className="text-xs text-neutral-500">Uploaded URL</div>
            <div className="mt-1 break-all rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs">
              {imageUrl}
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="uploaded" className="h-auto w-full" />
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => runLens(imageUrl)}
                disabled={searching || uploading}
                className={cx(
                  "rounded-xl px-4 py-3 text-sm font-semibold",
                  searching || uploading
                    ? "cursor-not-allowed bg-neutral-200 text-neutral-600"
                    : "bg-emerald-700 text-white hover:bg-emerald-600"
                )}
              >
                {searching ? "Searching…" : "Search Lens"}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {raw?.knowledge_graph ? (
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">
            {raw.knowledge_graph.title || "Knowledge Graph"}
          </div>
          {raw.knowledge_graph.description ? (
            <div className="mt-1 text-sm text-neutral-700">{raw.knowledge_graph.description}</div>
          ) : null}
          {raw.knowledge_graph.website ? (
            <a
              className="mt-2 inline-block text-sm text-blue-700 hover:underline"
              href={raw.knowledge_graph.website}
              target="_blank"
              rel="noreferrer"
            >
              {raw.knowledge_graph.website}
            </a>
          ) : null}
        </div>
      ) : null}

      {matches.length ? (
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">Visual matches</div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {matches.slice(0, 10).map((m, i) => (
              <a
                key={`${m.link ?? "x"}-${i}`}
                href={m.link}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-neutral-200 p-3 hover:border-neutral-300"
              >
                <div className="flex gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.thumbnail ? (
                    <img
                      src={m.thumbnail}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="h-16 w-16 shrink-0 rounded-xl bg-neutral-100" />
                  )}

                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-neutral-900 group-hover:underline">
                      {m.title || "Untitled result"}
                    </div>
                    <div className="mt-1 truncate text-xs text-neutral-600">{m.source || ""}</div>
                    <div className="mt-1 truncate text-xs text-neutral-500">{m.link || ""}</div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : raw ? (
        <div className="mt-6 text-sm text-neutral-700">No visual matches returned.</div>
      ) : null}

      {raw ? (
        <details className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <summary className="cursor-pointer text-sm font-semibold">Raw response</summary>
          <pre className="mt-3 overflow-auto rounded-xl bg-neutral-50 p-3 text-xs">
            {JSON.stringify(raw, null, 2)}
          </pre>
        </details>
      ) : null}
    </div>
  );
}
