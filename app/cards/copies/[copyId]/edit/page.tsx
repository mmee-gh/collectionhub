// app/cards/copies/[copyId]/edit/page.tsx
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

  const updated = await prisma.cardCopy.update({
    where: { id: copyId },
    data: {
      graded: s(formData.get("graded")) === "on",
      gradingCompany: s(formData.get("gradingCompany")) || null,
      grade: s(formData.get("grade")) || null,
      autoGrade: s(formData.get("autoGrade")) || null,
      certNumber: s(formData.get("certNumber")) || null,

      isRookie: s(formData.get("isRookie")) === "on",
      isPop1: s(formData.get("isPop1")) === "on",

      parallelKey: s(formData.get("parallelKey")) || null,
      parallelColor: s(formData.get("parallelColor")) || null,

      isNumbered: s(formData.get("isNumbered")) === "on",
      serialThis: i(formData.get("serialThis")),
      serialTotal: i(formData.get("serialTotal")),

      hasAutograph: s(formData.get("hasAutograph")) === "on",
      autographType: s(formData.get("autographType")) || null,
      autographSigner: s(formData.get("autographSigner")) || null,

      hasMemorabilia: s(formData.get("hasMemorabilia")) === "on",
      memorabiliaType: s(formData.get("memorabiliaType")) || null,
      memorabiliaUse: s(formData.get("memorabiliaUse")) || null,

      storageLocation: s(formData.get("storageLocation")) || null,
      conditionNotes: s(formData.get("conditionNotes")) || null,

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
    select: { cardId: true },
  });

  revalidatePath(`/cards/${updated.cardId}`);
  revalidatePath("/cards");
  redirect(`/cards/${updated.cardId}`);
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

  const copy = await prisma.cardCopy.findUnique({
    where: { id: copyId },
    include: { card: true },
  });

  if (!copy) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Edit Copy
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Copy #{copy.id}</h1>
          <p className="mt-1 text-sm text-slate-700">
            {copy.card.year} {copy.card.playerFirstName} {copy.card.playerLastName} ·{" "}
            {copy.card.manufacturer} {copy.card.set}
            {copy.card.subset ? ` (${copy.card.subset})` : ""} #{copy.card.cardNumber}
          </p>
        </div>

        <Link
          href={`/cards/${copy.cardId}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
        >
          Back
        </Link>
      </div>

      <form action={updateCopy.bind(null, copy.id)} className="mt-6 grid gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Flags</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <CheckRow name="isRookie" label="Rookie" defaultChecked={copy.isRookie} />
            <CheckRow name="isPop1" label="Pop 1" defaultChecked={copy.isPop1} />
            <CheckRow name="isNumbered" label="Numbered" defaultChecked={copy.isNumbered} />
            <CheckRow name="graded" label="Graded" defaultChecked={copy.graded} />
            <CheckRow name="hasAutograph" label="Autograph" defaultChecked={copy.hasAutograph} />
            <CheckRow
              name="hasMemorabilia"
              label="Memorabilia"
              defaultChecked={copy.hasMemorabilia}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Parallel and Numbering</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Parallel</Label>
              <TextInput name="parallelKey" defaultValue={copy.parallelKey ?? ""} />
            </label>

            <label className="block">
              <Label>Parallel Color</Label>
              <TextInput name="parallelColor" defaultValue={copy.parallelColor ?? ""} />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <Label>Serial This</Label>
                <TextInput name="serialThis" type="number" defaultValue={copy.serialThis ?? ""} />
              </label>
              <label className="block">
                <Label>Serial Total</Label>
                <TextInput name="serialTotal" type="number" defaultValue={copy.serialTotal ?? ""} />
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Grading</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Company</Label>
              <TextInput name="gradingCompany" defaultValue={copy.gradingCompany ?? ""} />
            </label>
            <label className="block">
              <Label>Grade</Label>
              <TextInput name="grade" defaultValue={copy.grade ?? ""} />
            </label>
            <label className="block">
              <Label>Auto Grade</Label>
              <TextInput name="autoGrade" defaultValue={copy.autoGrade ?? ""} />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Cert #</Label>
              <TextInput name="certNumber" defaultValue={copy.certNumber ?? ""} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Auto and Memorabilia</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Autograph Type</Label>
              <TextInput name="autographType" defaultValue={copy.autographType ?? ""} />
            </label>
            <label className="block">
              <Label>Autograph Signer</Label>
              <TextInput name="autographSigner" defaultValue={copy.autographSigner ?? ""} />
            </label>

            <label className="block">
              <Label>Memorabilia Type</Label>
              <TextInput name="memorabiliaType" defaultValue={copy.memorabiliaType ?? ""} />
            </label>
            <label className="block sm:col-span-2 lg:col-span-2">
              <Label>Memorabilia Use</Label>
              <TextInput name="memorabiliaUse" defaultValue={copy.memorabiliaUse ?? ""} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Storage and Condition</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Storage Location</Label>
              <TextInput name="storageLocation" defaultValue={copy.storageLocation ?? ""} />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Condition Notes</Label>
              <TextInput name="conditionNotes" defaultValue={copy.conditionNotes ?? ""} />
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
              <TextInput
                name="shipping"
                type="number"
                step="0.01"
                defaultValue={copy.shipping ?? ""}
              />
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
              <TextInput
                name="salePrice"
                type="number"
                step="0.01"
                defaultValue={copy.salePrice ?? ""}
              />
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
            href={`/cards/${copy.cardId}`}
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
