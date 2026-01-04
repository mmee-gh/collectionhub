// app/books/[id]/edit/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

type Props = { params: Promise<{ id: string }> };

function s(v: FormDataEntryValue | null) {
  return typeof v === "string" ? v.trim() : "";
}

function i(v: FormDataEntryValue | null) {
  const n = Number(s(v));
  return Number.isFinite(n) ? n : null;
}

async function updateBook(bookId: number, formData: FormData) {
  "use server";

  const title = s(formData.get("title"));
  if (!title) throw new Error("Missing required fields.");

  await prisma.book.update({
    where: { id: bookId },
    data: {
      title,
      subtitle: s(formData.get("subtitle")) || null,
      volume: s(formData.get("volume")) || null,

      authorFirstName: s(formData.get("authorFirstName")) || null,
      authorLastName: s(formData.get("authorLastName")) || null,

      publisher: s(formData.get("publisher")) || null,
      publicationCity: s(formData.get("publicationCity")) || null,
      language: s(formData.get("language")) || null,

      firstPrintYear: i(formData.get("firstPrintYear")),
      firstPrintMonth: i(formData.get("firstPrintMonth")),

      isbn: s(formData.get("isbn")) || null,
      edition: s(formData.get("edition")) || null,
      format: s(formData.get("format")) || null,
      binding: s(formData.get("binding")) || null,
      pages: i(formData.get("pages")),
      dimensions: s(formData.get("dimensions")) || null,

      notes: s(formData.get("notes")) || null,
    },
  });

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/books");
  redirect(`/books/${bookId}`);
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-sm font-medium text-slate-800">{children}</span>;
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return (
    <input
      {...rest}
      className={[
        "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900",
        "placeholder:text-slate-400 shadow-sm",
        "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500",
        className ?? "",
      ].join(" ")}
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className, ...rest } = props;
  return (
    <textarea
      {...rest}
      className={[
        "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900",
        "placeholder:text-slate-400 shadow-sm",
        "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500",
        className ?? "",
      ].join(" ")}
    />
  );
}

export default async function EditBookPage({ params }: Props) {
  const { id } = await params;
  const bookId = Number(id);
  if (!Number.isFinite(bookId)) notFound();

  const book = await prisma.book.findUnique({
    where: { id: bookId },
  });

  if (!book) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Edit Book</h1>
          <p className="mt-1 text-sm text-slate-700">
            This edits the book record (the parent), not an individual owned copy.
          </p>
        </div>

        <Link
          href={`/books/${bookId}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
        >
          Back
        </Link>
      </div>

      <form action={updateBook.bind(null, bookId)} className="mt-6 grid gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <Label>Title</Label>
              <TextInput name="title" defaultValue={book.title ?? ""} required />
            </label>

            <label className="block sm:col-span-2">
              <Label>Subtitle</Label>
              <TextInput name="subtitle" defaultValue={book.subtitle ?? ""} />
            </label>

            <label className="block">
              <Label>Volume</Label>
              <TextInput name="volume" defaultValue={book.volume ?? ""} />
            </label>

            <label className="block">
              <Label>Language</Label>
              <TextInput name="language" defaultValue={book.language ?? ""} />
            </label>

            <label className="block">
              <Label>Author First</Label>
              <TextInput name="authorFirstName" defaultValue={book.authorFirstName ?? ""} />
            </label>

            <label className="block">
              <Label>Author Last</Label>
              <TextInput name="authorLastName" defaultValue={book.authorLastName ?? ""} />
            </label>

            <label className="block">
              <Label>Publisher</Label>
              <TextInput name="publisher" defaultValue={book.publisher ?? ""} />
            </label>

            <label className="block">
              <Label>Publication City</Label>
              <TextInput name="publicationCity" defaultValue={book.publicationCity ?? ""} />
            </label>

            <label className="block">
              <Label>First Print Year</Label>
              <TextInput
                name="firstPrintYear"
                type="number"
                defaultValue={book.firstPrintYear ?? ""}
              />
            </label>

            <label className="block">
              <Label>First Print Month</Label>
              <TextInput
                name="firstPrintMonth"
                type="number"
                defaultValue={book.firstPrintMonth ?? ""}
              />
            </label>

            <label className="block">
              <Label>ISBN</Label>
              <TextInput name="isbn" defaultValue={book.isbn ?? ""} />
            </label>

            <label className="block">
              <Label>Edition</Label>
              <TextInput name="edition" defaultValue={book.edition ?? ""} />
            </label>

            <label className="block">
              <Label>Format</Label>
              <TextInput name="format" defaultValue={book.format ?? ""} />
            </label>

            <label className="block">
              <Label>Binding</Label>
              <TextInput name="binding" defaultValue={book.binding ?? ""} />
            </label>

            <label className="block">
              <Label>Pages</Label>
              <TextInput name="pages" type="number" defaultValue={book.pages ?? ""} />
            </label>

            <label className="block">
              <Label>Dimensions</Label>
              <TextInput name="dimensions" defaultValue={book.dimensions ?? ""} />
            </label>

            <label className="block sm:col-span-2">
              <Label>Notes</Label>
              <TextArea name="notes" defaultValue={book.notes ?? ""} rows={5} />
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <Link
              href={`/books/${bookId}`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Save
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
