// app/books/[id]/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import fs from "fs/promises";
import path from "path";
import CopyGalleryClient from "./CopyGalleryClient";

export const runtime = "nodejs";

type Props = { params: Promise<{ id: string }> };

async function safeUnlinkPublicFile(filePath: string) {
  try {
    if (!filePath.startsWith("/uploads/books/")) return;
    const abs = path.join(process.cwd(), "public", filePath);
    await fs.unlink(abs);
  } catch {
    // ignore
  }
}

function copyTitleParts(book: any, c: any, rawLabel: string) {
  const parts: string[] = [];

  if (book?.title) parts.push(String(book.title));
  if (book?.subtitle) parts.push(`: ${book.subtitle}`);
  if (book?.volume) parts.push(`(Vol. ${book.volume})`);

  const base = parts.join(" ").replace(/\s+/g, " ").trim();

  const flags: string[] = [];
  if (c?.signed) flags.push("Signed");
  if (c?.inscribed) flags.push("Inscribed");
  if (c?.hasDustJacket) flags.push("DJ");
  if (c?.exLibrary) flags.push("Ex-Library");

  const flagStr = flags.length ? ` • ${flags.join(" • ")}` : "";

  return { base, flagStr, rawLabel };
}

async function deleteBook(bookId: number) {
  "use server";

  const images = await prisma.bookImage.findMany({
    where: { bookCopy: { bookId } },
    select: { filePath: true },
  });

  await prisma.book.delete({ where: { id: bookId } });

  for (const img of images) {
    await safeUnlinkPublicFile(img.filePath);
  }

  revalidatePath("/books");
  redirect("/books");
}

async function deleteCopy(bookId: number, copyId: number) {
  "use server";

  const images = await prisma.bookImage.findMany({
    where: { bookCopyId: copyId },
    select: { filePath: true },
  });

  await prisma.bookCopy.delete({ where: { id: copyId } });

  for (const img of images) {
    await safeUnlinkPublicFile(img.filePath);
  }

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/books");
  redirect(`/books/${bookId}`);
}

export default async function BookDetailPage({ params }: Props) {
  const { id } = await params;
  const bookId = Number(id);
  if (!Number.isFinite(bookId)) notFound();

  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: {
      copies: {
        orderBy: { createdAt: "desc" },
        include: { images: true },
      },
    },
  });

  if (!book) notFound();

  const author = [book.authorFirstName, book.authorLastName].filter(Boolean).join(" ").trim();

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Book Detail
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {book.title}
            {book.subtitle ? `: ${book.subtitle}` : ""}
          </h1>

          <div className="mt-1 text-sm text-slate-700">
            {author ? author : "Unknown author"}
            {book.volume ? ` · Vol. ${book.volume}` : ""}
          </div>

          <div className="mt-1 text-xs text-slate-500">
            {book.publisher ? book.publisher : "Unknown publisher"}
            {book.publicationCity ? ` · ${book.publicationCity}` : ""}
            {book.firstPrintYear ? ` · First print ${book.firstPrintYear}` : ""}
            {book.language ? ` · ${book.language}` : ""}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/books/${book.id}/add-copy`}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Add Copy
          </Link>
          <Link
            href={`/books/${book.id}/edit`}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Edit Book
          </Link>
          <form action={deleteBook.bind(null, book.id)}>
            <button
              type="submit"
              className="rounded-md border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
            >
              Delete
            </button>
          </form>
          <Link
            href="/books"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Back
          </Link>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Copies</h2>
            <p className="mt-1 text-sm text-slate-600">Owned copies, images, and attributes.</p>
          </div>
          <div className="text-sm text-slate-600">Total: {book.copies.length}</div>
        </div>

        {book.copies.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-sm">
            No copies yet.
          </div>
        ) : (
          <div className="mt-4 grid gap-4">
            {book.copies.map((c, idx) => {
              const copyNum = book.copies.length - idx;
              const title = copyTitleParts(book, c, `Copy #${copyNum}`);

              const galleryImages = (c.images ?? [])
                .map((im: any) => ({
                  src: im.filePath as string,
                  alt: book.title,
                }))
                .filter((im: any) => typeof im.src === "string" && im.src.length > 0);

              return (
                <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900">
                        {title.base} {title.rawLabel}
                        {title.flagStr}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        Added {new Date(c.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/books/copies/${c.id}/images`}
                        className="inline-flex rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
                      >
                        Manage Images
                      </Link>
                      <Link
                        href={`/books/copies/${c.id}/edit`}
                        className="inline-flex rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
                      >
                        Edit Copy
                      </Link>
                      <form action={deleteCopy.bind(null, book.id, c.id)}>
                        <button
                          type="submit"
                          className="inline-flex rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
                        >
                          Delete Copy
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <span className="font-medium text-slate-700">Printing:</span>{" "}
                      {c.printingYear ? String(c.printingYear) : "N/A"}
                      {c.printingMonth ? `/${String(c.printingMonth).padStart(2, "0")}` : ""}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Condition:</span>{" "}
                      {c.condition ?? "N/A"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Dust Jacket:</span>{" "}
                      {c.hasDustJacket ? c.dustJacketCondition ?? "Yes" : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Signed:</span>{" "}
                      {c.signed ? "Yes" : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Inscribed:</span>{" "}
                      {c.inscribed ? "Yes" : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Ex-Library:</span>{" "}
                      {c.exLibrary ? "Yes" : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Purchase:</span>{" "}
                      {c.purchasePrice != null ? `$${c.purchasePrice}` : "N/A"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Storage:</span>{" "}
                      {c.storageLocation ?? "N/A"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Images:</span> {c.images.length}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <CopyGalleryClient images={galleryImages} className="justify-start" thumbSize={150} />
                  </div>

                  {c.notes && (
                    <div className="mt-3 text-sm text-slate-700">
                      <span className="font-medium text-slate-700">Notes:</span> {c.notes}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
