// app/books/[id]/add-copy/page.tsx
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

function f(v: FormDataEntryValue | null) {
  const n = Number(s(v));
  return Number.isFinite(n) ? n : null;
}

async function addCopy(bookId: number, formData: FormData) {
  "use server";

  const created = await prisma.bookCopy.create({
    data: {
      bookId,

      printingYear: i(formData.get("printingYear")),
      printingMonth: i(formData.get("printingMonth")),

      condition: s(formData.get("condition")) || null,
      dustJacketCondition: s(formData.get("dustJacketCondition")) || null,
      hasDustJacket: s(formData.get("hasDustJacket")) === "on",
      exLibrary: s(formData.get("exLibrary")) === "on",

      signed: s(formData.get("signed")) === "on",
      inscribed: s(formData.get("inscribed")) === "on",
      inscriptionText: s(formData.get("inscriptionText")) || null,

      provenance: s(formData.get("provenance")) || null,
      storageLocation: s(formData.get("storageLocation")) || null,

      purchaseDate: (() => {
        const v = s(formData.get("purchaseDate"));
        if (!v) return null;
        const d = new Date(v);
        return Number.isFinite(d.getTime()) ? d : null;
      })(),
      purchaseSource: s(formData.get("purchaseSource")) || null,
      purchasePrice: f(formData.get("purchasePrice")),
      tax: f(formData.get("tax")),
      shipping: f(formData.get("shipping")),
      allInCost: f(formData.get("allInCost")),

      estimatedValue: f(formData.get("estimatedValue")),
      lastValueCheck: (() => {
        const v = s(formData.get("lastValueCheck"));
        if (!v) return null;
        const d = new Date(v);
        return Number.isFinite(d.getTime()) ? d : null;
      })(),
      compNotes: s(formData.get("compNotes")) || null,

      notes: s(formData.get("notes")) || null,
    },
    select: { id: true },
  });

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/books");
  redirect(`/books/${bookId}?copyAdded=${created.id}`);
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

function CheckRow({ name, label }: { name: string; label: string }) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
      <input
        type="checkbox"
        name={name}
        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
      />
      <span className="text-sm font-medium text-slate-800">{label}</span>
    </label>
  );
}

export default async function AddCopyPage({ params }: Props) {
  const { id } = await params;
  const bookId = Number(id);
  if (!Number.isFinite(bookId)) notFound();

  const book = await prisma.book.findUnique({
    where: { id: bookId },
    select: {
      id: true,
      title: true,
      subtitle: true,
      volume: true,
      authorFirstName: true,
      authorLastName: true,
    },
  });

  if (!book) notFound();

  const author = [book.authorFirstName, book.authorLastName].filter(Boolean).join(" ").trim();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Add Copy</h1>
          <p className="mt-1 text-sm text-slate-700">
            {book.title}
            {book.subtitle ? `: ${book.subtitle}` : ""}
            {book.volume ? ` · Vol. ${book.volume}` : ""}
            {author ? ` · ${author}` : ""}
          </p>
        </div>

        <Link
          href={`/books/${book.id}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
        >
          Back
        </Link>
      </div>

      <form action={addCopy.bind(null, book.id)} className="mt-6 grid gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Flags</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <CheckRow name="hasDustJacket" label="Has Dust Jacket" />
            <CheckRow name="exLibrary" label="Ex-Library" />
            <CheckRow name="signed" label="Signed" />
            <CheckRow name="inscribed" label="Inscribed" />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Printing</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Printing Year</Label>
              <TextInput name="printingYear" type="number" placeholder="1902" />
            </label>

            <label className="block">
              <Label>Printing Month</Label>
              <TextInput name="printingMonth" type="number" placeholder="1-12" />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Edition Notes</Label>
              <TextInput name="condition" placeholder="First, later printing, etc." />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Condition</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Condition</Label>
              <TextInput name="condition" placeholder="Very Good, Fine, etc." />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Dust Jacket Condition</Label>
              <TextInput name="dustJacketCondition" placeholder="Good, chipped, price-clipped, etc." />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Storage Location</Label>
              <TextInput name="storageLocation" placeholder="Shelf 2, Cabinet A, Safe" />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Signatures and Provenance</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Inscription Text</Label>
              <TextArea name="inscriptionText" rows={3} placeholder="If inscribed, paste the text here" />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Provenance</Label>
              <TextInput name="provenance" placeholder="Prior owner, bookplate, auction, etc." />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Acquisition and Value</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Purchase Date</Label>
              <TextInput name="purchaseDate" type="date" />
            </label>
            <label className="block">
              <Label>Purchase Source</Label>
              <TextInput name="purchaseSource" placeholder="AbeBooks, eBay, dealer, show" />
            </label>
            <label className="block">
              <Label>Purchase Price</Label>
              <TextInput name="purchasePrice" type="number" step="0.01" placeholder="250.00" />
            </label>

            <label className="block">
              <Label>Tax</Label>
              <TextInput name="tax" type="number" step="0.01" placeholder="0.00" />
            </label>
            <label className="block">
              <Label>Shipping</Label>
              <TextInput name="shipping" type="number" step="0.01" placeholder="0.00" />
            </label>
            <label className="block">
              <Label>All-in Cost</Label>
              <TextInput name="allInCost" type="number" step="0.01" placeholder="0.00" />
            </label>

            <label className="block">
              <Label>Estimated Value</Label>
              <TextInput name="estimatedValue" type="number" step="0.01" placeholder="0.00" />
            </label>
            <label className="block">
              <Label>Last Value Check</Label>
              <TextInput name="lastValueCheck" type="date" />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Comp Notes</Label>
              <TextInput name="compNotes" placeholder="Link, auction notes, rationale" />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Notes</Label>
              <TextInput name="notes" placeholder="Anything else about this copy" />
            </label>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <Link
            href={`/books/${book.id}`}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Add Copy
          </button>
        </div>
      </form>
    </div>
  );
}
