// app/books/copies/[copyId]/edit/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

type Props = { params: Promise<{ copyId: string }> };

function s(v: FormDataEntryValue | null) {
  return typeof v === "string" ? v.trim() : "";
}

function i(v: FormDataEntryValue | null) {
  const raw = s(v);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function f(v: FormDataEntryValue | null) {
  const raw = s(v);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function dt(v: FormDataEntryValue | null) {
  const raw = s(v);
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isFinite(d.getTime()) ? d : null;
}

function dateInputValue(d: Date | null) {
  if (!d) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

async function updateCopy(copyId: number, formData: FormData) {
  "use server";

  const updated = await prisma.bookCopy.update({
    where: { id: copyId },
    data: {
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

      purchaseDate: dt(formData.get("purchaseDate")),
      purchaseSource: s(formData.get("purchaseSource")) || null,
      purchasePrice: f(formData.get("purchasePrice")),
      tax: f(formData.get("tax")),
      shipping: f(formData.get("shipping")),
      allInCost: f(formData.get("allInCost")),

      estimatedValue: f(formData.get("estimatedValue")),
      lastValueCheck: dt(formData.get("lastValueCheck")),
      compNotes: s(formData.get("compNotes")) || null,

      status: s(formData.get("status")) || "owned",
      saleDate: dt(formData.get("saleDate")),
      salePrice: f(formData.get("salePrice")),
      fees: f(formData.get("fees")),
      netProceeds: f(formData.get("netProceeds")),
      tradeDetails: s(formData.get("tradeDetails")) || null,

      notes: s(formData.get("notes")) || null,
    },
    select: { bookId: true },
  });

  revalidatePath(`/books/${updated.bookId}`);
  revalidatePath("/books");
  redirect(`/books/${updated.bookId}`);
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

function CheckRow({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
      />
      <span className="text-sm font-medium text-slate-800">{label}</span>
    </label>
  );
}

export default async function EditCopyPage({ params }: Props) {
  const { copyId: copyIdRaw } = await params;
  const copyId = Number(copyIdRaw);
  if (!Number.isFinite(copyId)) notFound();

  const copy = await prisma.bookCopy.findUnique({
    where: { id: copyId },
    include: { book: true },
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
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Edit Copy</div>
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
          Back
        </Link>
      </div>

      <form action={updateCopy.bind(null, copy.id)} className="mt-6 grid gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Flags</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <CheckRow name="hasDustJacket" label="Has dust jacket" defaultChecked={copy.hasDustJacket} />
            <CheckRow name="exLibrary" label="Ex library" defaultChecked={copy.exLibrary} />
            <CheckRow name="signed" label="Signed" defaultChecked={copy.signed} />
            <CheckRow name="inscribed" label="Inscribed" defaultChecked={copy.inscribed} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Printing and Condition</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Printing Year</Label>
              <TextInput name="printingYear" type="number" defaultValue={copy.printingYear ?? ""} />
            </label>

            <label className="block">
              <Label>Printing Month</Label>
              <TextInput name="printingMonth" type="number" defaultValue={copy.printingMonth ?? ""} />
            </label>

            <label className="block">
              <Label>Condition</Label>
              <TextInput name="condition" defaultValue={copy.condition ?? ""} placeholder="Fine, VG, Good" />
            </label>

            <label className="block">
              <Label>Dust Jacket Condition</Label>
              <TextInput
                name="dustJacketCondition"
                defaultValue={copy.dustJacketCondition ?? ""}
                placeholder="Fine, VG, Good"
              />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Inscription Text</Label>
              <TextArea name="inscriptionText" rows={3} defaultValue={copy.inscriptionText ?? ""} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Provenance and Storage</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Provenance</Label>
              <TextArea name="provenance" rows={3} defaultValue={copy.provenance ?? ""} />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Storage Location</Label>
              <TextInput name="storageLocation" defaultValue={copy.storageLocation ?? ""} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Acquisition and Value</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Purchase Date</Label>
              <TextInput
                name="purchaseDate"
                type="date"
                defaultValue={dateInputValue(copy.purchaseDate)}
              />
            </label>

            <label className="block">
              <Label>Purchase Source</Label>
              <TextInput name="purchaseSource" defaultValue={copy.purchaseSource ?? ""} />
            </label>

            <label className="block">
              <Label>Purchase Price</Label>
              <TextInput
                name="purchasePrice"
                type="number"
                step="0.01"
                defaultValue={copy.purchasePrice ?? ""}
              />
            </label>

            <label className="block">
              <Label>Tax</Label>
              <TextInput name="tax" type="number" step="0.01" defaultValue={copy.tax ?? ""} />
            </label>

            <label className="block">
              <Label>Shipping</Label>
              <TextInput name="shipping" type="number" step="0.01" defaultValue={copy.shipping ?? ""} />
            </label>

            <label className="block">
              <Label>All-in Cost</Label>
              <TextInput
                name="allInCost"
                type="number"
                step="0.01"
                defaultValue={copy.allInCost ?? ""}
              />
            </label>

            <label className="block">
              <Label>Estimated Value</Label>
              <TextInput
                name="estimatedValue"
                type="number"
                step="0.01"
                defaultValue={copy.estimatedValue ?? ""}
              />
            </label>

            <label className="block">
              <Label>Last Value Check</Label>
              <TextInput
                name="lastValueCheck"
                type="date"
                defaultValue={dateInputValue(copy.lastValueCheck)}
              />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Comp Notes</Label>
              <TextInput name="compNotes" defaultValue={copy.compNotes ?? ""} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Disposition</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Status</Label>
              <TextInput name="status" defaultValue={copy.status ?? "owned"} placeholder="owned, sold, traded" />
            </label>

            <label className="block">
              <Label>Sale Date</Label>
              <TextInput name="saleDate" type="date" defaultValue={dateInputValue(copy.saleDate)} />
            </label>

            <label className="block">
              <Label>Sale Price</Label>
              <TextInput name="salePrice" type="number" step="0.01" defaultValue={copy.salePrice ?? ""} />
            </label>

            <label className="block">
              <Label>Fees</Label>
              <TextInput name="fees" type="number" step="0.01" defaultValue={copy.fees ?? ""} />
            </label>

            <label className="block">
              <Label>Net Proceeds</Label>
              <TextInput
                name="netProceeds"
                type="number"
                step="0.01"
                defaultValue={copy.netProceeds ?? ""}
              />
            </label>

            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Trade Details</Label>
              <TextArea name="tradeDetails" rows={3} defaultValue={copy.tradeDetails ?? ""} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Notes</h2>
          <div className="mt-4">
            <TextArea name="notes" rows={4} defaultValue={copy.notes ?? ""} />
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <Link
            href={`/books/${copy.bookId}`}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Save Copy
          </button>
        </div>
      </form>
    </div>
  );
}
