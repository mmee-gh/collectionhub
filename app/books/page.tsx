// app/books/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import fs from "fs/promises";
import path from "path";
import type { Prisma } from "@prisma/client";

export const runtime = "nodejs";

type SearchParams = {
  q?: string | string[];
  limit?: string | string[];

  publisher?: string | string[];
  author?: string | string[];

  signed?: string | string[];
  exlib?: string | string[];
  dj?: string | string[];
};

type Props = {
  searchParams?: Promise<SearchParams>;
};

function norm(v: unknown) {
  return typeof v === "string" ? v.trim() : "";
}

function asOne(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function asMany(v: string | string[] | undefined) {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function parseLimit(v: string | undefined) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 200;
  return Math.max(1, Math.min(2000, Math.floor(n)));
}

async function safeUnlinkPublicFile(filePath: string) {
  try {
    if (!filePath.startsWith("/uploads/books/")) return;
    const abs = path.join(process.cwd(), "public", filePath);
    await fs.unlink(abs);
  } catch {
    // ignore
  }
}

async function deleteBook(formData: FormData) {
  "use server";

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" ? Number(idRaw) : NaN;
  if (!Number.isFinite(id)) return;

  const images = await prisma.bookImage.findMany({
    where: { bookCopy: { bookId: id } },
    select: { filePath: true },
  });

  await prisma.book.delete({ where: { id } });

  for (const img of images) {
    await safeUnlinkPublicFile(img.filePath);
  }

  revalidatePath("/books");
  redirect("/books");
}

export default async function BooksPage({ searchParams }: Props) {
  const sp = searchParams ? await searchParams : undefined;

  const q = norm(asOne(sp?.q));
  const limit = parseLimit(asOne(sp?.limit));

  const publishers = asMany(sp?.publisher).map(norm).filter(Boolean);
  const authors = asMany(sp?.author).map(norm).filter(Boolean);

  const signedOnly = asOne(sp?.signed) === "1";
  const exlibOnly = asOne(sp?.exlib) === "1";
  const djOnly = asOne(sp?.dj) === "1";

  const textWhere: Prisma.BookWhereInput | undefined = q
    ? {
        OR: [
          { title: { contains: q } },
          { subtitle: { contains: q } },
          { authorFirstName: { contains: q } },
          { authorLastName: { contains: q } },
          { publisher: { contains: q } },
          { publicationCity: { contains: q } },
          { isbn: { contains: q } },
          { edition: { contains: q } },
          { format: { contains: q } },
          { binding: { contains: q } },
          ...(Number.isFinite(Number(q)) ? [{ firstPrintYear: Number(q) }] : []),
        ],
      }
    : undefined;

  const andFilters: Prisma.BookWhereInput[] = [];

  if (publishers.length) andFilters.push({ publisher: { in: publishers } });

  if (authors.length) {
    const ors: Prisma.BookWhereInput[] = [];
    for (const a of authors) {
      const [first, last] = a.split("|");
      if (last) {
        ors.push({
          authorFirstName: first ?? "",
          authorLastName: last ?? "",
        });
      }
    }
    if (ors.length) andFilters.push({ OR: ors });
  }

  if (signedOnly) andFilters.push({ copies: { some: { signed: true } } });
  if (exlibOnly) andFilters.push({ copies: { some: { exLibrary: true } } });
  if (djOnly) andFilters.push({ copies: { some: { hasDustJacket: true } } });

  const where: Prisma.BookWhereInput | undefined =
    textWhere || andFilters.length
      ? { AND: [...(textWhere ? [textWhere] : []), ...andFilters] }
      : undefined;

  const [books, facetPublishers, facetAuthors] = await Promise.all([
    prisma.book.findMany({
      where,
      take: limit,
      orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
      include: { copies: true },
    }),

    prisma.book.findMany({
      distinct: ["publisher"],
      select: { publisher: true },
      orderBy: { publisher: "asc" },
    }),

    prisma.book.findMany({
      distinct: ["authorLastName", "authorFirstName"],
      select: { authorFirstName: true, authorLastName: true },
      orderBy: [{ authorLastName: "asc" }, { authorFirstName: "asc" }],
    }),
  ]);

  const publishersList = facetPublishers.map((x) => x.publisher).filter((v): v is string => !!v);

  const authorsList = facetAuthors
    .map((a) => ({
      value: `${a.authorFirstName ?? ""}|${a.authorLastName ?? ""}`,
      label: `${a.authorFirstName ?? ""} ${a.authorLastName ?? ""}`.trim(),
    }))
    .filter((a) => a.label.length > 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Books</h1>
          <p className="mt-1 text-sm text-slate-600">Title records with owned copies.</p>
        </div>

        <Link
          href="/books/new"
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          Add Book
        </Link>
      </div>

      <form method="get" action="/books" className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search title, author, publisher, year, isbn..."
            className="w-full flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:min-w-105"
          />

          <input type="hidden" name="limit" value={String(limit)} />

          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Search
          </button>

          <Link
            href="/books"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Clear
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" name="signed" value="1" defaultChecked={signedOnly} />
            Signed
          </label>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" name="dj" value="1" defaultChecked={djOnly} />
            Has dust jacket
          </label>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" name="exlib" value="1" defaultChecked={exlibOnly} />
            Ex library
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <div className="mb-1 text-xs font-semibold text-slate-600">Publisher</div>
            <select
              name="publisher"
              defaultValue={publishers[0] ?? ""}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Any</option>
              {publishersList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 text-xs font-semibold text-slate-600">Author</div>
            <select
              name="author"
              defaultValue={authors[0] ?? ""}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Any</option>
              {authorsList.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {books.length === 0 ? (
          <div className="p-6 text-sm text-slate-700">
            {q ? (
              <>
                No books found for <span className="font-medium">{q}</span>.
              </>
            ) : (
              "No books yet."
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {books.map((b) => {
              const copies = b.copies ?? [];
              const signedCount = copies.filter((c) => c.signed).length;
              const djCount = copies.filter((c) => c.hasDustJacket).length;

              return (
                <li key={b.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={`/books/${b.id}`} className="block flex-1 hover:opacity-95">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="font-semibold text-slate-900">
                          {b.title}
                          {b.subtitle ? `: ${b.subtitle}` : ""}
                          {b.volume ? ` (Vol. ${b.volume})` : ""}
                        </div>
                        <div className="text-sm text-slate-600">Copies: {copies.length}</div>
                      </div>

                      <div className="mt-1 text-sm text-slate-700">
                        {[b.authorFirstName, b.authorLastName].filter(Boolean).join(" ").trim() || "Unknown author"}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        {b.publisher ? b.publisher : "Unknown publisher"}
                        {b.firstPrintYear ? `, ${b.firstPrintYear}` : ""}
                        {b.publicationCity ? `, ${b.publicationCity}` : ""}
                        {signedCount ? ` • Signed: ${signedCount}` : ""}
                        {djCount ? ` • Dust jacket: ${djCount}` : ""}
                      </div>
                    </Link>

                    <form action={deleteBook} className="shrink-0">
                      <input type="hidden" name="id" value={b.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
