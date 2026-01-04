// app/books/copies/[copyId]/images/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import fs from "fs/promises";
import path from "path";
import Uploader from "./Uploader";

export const runtime = "nodejs";

type Props = { params: Promise<{ copyId: string }> };

async function safeUnlinkPublicFile(filePath: string) {
  try {
    if (!filePath.startsWith("/uploads/books/")) return;
    const abs = path.join(process.cwd(), "public", filePath);
    await fs.unlink(abs);
  } catch {
    // ignore
  }
}

async function deleteImage(formData: FormData) {
  "use server";

  const imageIdRaw = formData.get("imageId");
  const copyIdRaw = formData.get("copyId");

  const imageId = typeof imageIdRaw === "string" ? Number(imageIdRaw) : NaN;
  const copyId = typeof copyIdRaw === "string" ? Number(copyIdRaw) : NaN;

  if (!Number.isFinite(imageId) || !Number.isFinite(copyId)) return;

  const img = await prisma.bookImage.findUnique({
    where: { id: imageId },
    select: { id: true, filePath: true, bookCopyId: true },
  });

  if (!img || img.bookCopyId !== copyId) return;

  await prisma.bookImage.delete({ where: { id: imageId } });
  await safeUnlinkPublicFile(img.filePath);

  const bookCopy = await prisma.bookCopy.findUnique({
    where: { id: copyId },
    select: { bookId: true },
  });

  revalidatePath(`/books/copies/${copyId}/images`);
  if (bookCopy?.bookId) revalidatePath(`/books/${bookCopy.bookId}`);
  redirect(`/books/copies/${copyId}/images`);
}

export default async function CopyImagesPage({ params }: Props) {
  const { copyId: copyIdRaw } = await params;
  const copyId = Number(copyIdRaw);
  if (!Number.isFinite(copyId)) notFound();

  const copy = await prisma.bookCopy.findUnique({
    where: { id: copyId },
    include: {
      book: true,
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!copy) notFound();

  const author = [copy.book.authorFirstName, copy.book.authorLastName].filter(Boolean).join(" ").trim();
  const titleLine = [
    copy.book.title,
    copy.book.subtitle ? `: ${copy.book.subtitle}` : "",
    copy.book.volume ? ` (Vol. ${copy.book.volume})` : "",
  ]
    .join("")
    .trim();

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Copy Images
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Copy #{copy.id}</h1>
          <p className="mt-1 text-sm text-slate-700">
            {titleLine}
            {author ? ` · ${author}` : ""}
          </p>
        </div>

        <Link
          href={`/books/${copy.bookId}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
        >
          Back to Book
        </Link>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Upload</h2>
        <div className="mt-3">
          <Uploader copyId={copy.id} />
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">Images ({copy.images.length})</h2>
        </div>

        {copy.images.length === 0 ? (
          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-sm">
            No images yet.
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {copy.images.map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.filePath}
                    alt={img.label ?? "Book image"}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900">
                        {img.label ?? "Unlabeled"}
                      </div>
                      <div className="mt-1 break-all text-xs text-slate-500">{img.filePath}</div>

                      <div className="mt-2">
                        <a
                          href={img.filePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-emerald-700 hover:underline"
                        >
                          Open
                        </a>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <form action={deleteImage}>
                        <input type="hidden" name="imageId" value={img.id} />
                        <input type="hidden" name="copyId" value={copy.id} />
                        <button
                          type="submit"
                          className="rounded-md border border-rose-200 bg-white px-2.5 py-2 text-xs font-medium text-rose-700 shadow-sm hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
