// app/books/new/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export const runtime = "nodejs";

function s(v: FormDataEntryValue | null) {
  return typeof v === "string" ? v.trim() : "";
}

function i(v: FormDataEntryValue | null) {
  const n = Number(s(v));
  return Number.isFinite(n) ? n : null;
}

async function createBook(formData: FormData) {
  "use server";

  const title = s(formData.get("title"));

  if (!title) {
    throw new Error("Missing required fields.");
  }

  const created = await prisma.book.create({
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
    select: { id: true },
  });

  redirect(`/books/${created.id}/add-copy`);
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

export default function NewBookPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Add Book</h1>
            <p className="mt-1 text-sm text-slate-600">
              This step creates the title record. Next step is adding your first copy.
            </p>
          </div>
          <Link
            href="/books"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Back
          </Link>
        </div>

        <form action={createBook} className="mt-6 grid gap-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900">Title Record</h2>
              <span className="text-xs text-slate-500">Fields marked * are required</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block sm:col-span-2 lg:col-span-3">
                <Label>Title*</Label>
                <TextInput name="title" required placeholder="The Varieties of Religious Experience" />
              </label>

              <label className="block sm:col-span-2 lg:col-span-3">
                <Label>Subtitle</Label>
                <TextInput name="subtitle" placeholder="" />
              </label>

              <label className="block">
                <Label>Volume</Label>
                <TextInput name="volume" placeholder="I" />
              </label>

              <label className="block">
                <Label>Author First</Label>
                <TextInput name="authorFirstName" placeholder="William" />
              </label>

              <label className="block">
                <Label>Author Last</Label>
                <TextInput name="authorLastName" placeholder="James" />
              </label>

              <label className="block">
                <Label>Publisher</Label>
                <TextInput name="publisher" placeholder="Longmans, Green, and Co." />
              </label>

              <label className="block">
                <Label>Publication City</Label>
                <TextInput name="publicationCity" placeholder="New York" />
              </label>

              <label className="block">
                <Label>Language</Label>
                <TextInput name="language" placeholder="English" />
              </label>

              <label className="block">
                <Label>First Print Year</Label>
                <TextInput name="firstPrintYear" type="number" placeholder="1902" />
              </label>

              <label className="block">
                <Label>First Print Month</Label>
                <TextInput name="firstPrintMonth" type="number" placeholder="6" />
              </label>

              <label className="block">
                <Label>ISBN</Label>
                <TextInput name="isbn" placeholder="" />
              </label>

              <label className="block">
                <Label>Edition</Label>
                <TextInput name="edition" placeholder="First" />
              </label>

              <label className="block">
                <Label>Format</Label>
                <TextInput name="format" placeholder="Hardcover" />
              </label>

              <label className="block">
                <Label>Binding</Label>
                <TextInput name="binding" placeholder="Cloth" />
              </label>

              <label className="block">
                <Label>Pages</Label>
                <TextInput name="pages" type="number" placeholder="534" />
              </label>

              <label className="block sm:col-span-2">
                <Label>Dimensions</Label>
                <TextInput name="dimensions" placeholder="8vo" />
              </label>

              <label className="block sm:col-span-2 lg:col-span-3">
                <Label>Notes</Label>
                <TextInput name="notes" placeholder="" />
              </label>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/books"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Next: Add Copy
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
