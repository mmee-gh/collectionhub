// app/cards/[id]/add-copy/page.tsx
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

async function addCopy(cardId: number, formData: FormData) {
  "use server";

  const created = await prisma.cardCopy.create({
    data: {
      cardId,

      graded: s(formData.get("graded")) === "on",
      gradingCompany: s(formData.get("gradingCompany")) || null,
      grade: s(formData.get("grade")) || null,
      autoGrade: s(formData.get("autoGrade")) || null,
      certNumber: s(formData.get("certNumber")) || null,

      isRookie: s(formData.get("isRookie")) === "on",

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

      isPop1: s(formData.get("isPop1")) === "on",

      storageLocation: s(formData.get("storageLocation")) || null,
      conditionNotes: s(formData.get("conditionNotes")) || null,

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

  revalidatePath(`/cards/${cardId}`);
  revalidatePath("/cards");
  redirect(`/cards/${cardId}?copyAdded=${created.id}`);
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
  const cardId = Number(id);
  if (!Number.isFinite(cardId)) notFound();

  const card = await prisma.card.findUnique({
    where: { id: cardId },
    select: {
      id: true,
      year: true,
      manufacturer: true,
      set: true,
      subset: true,
      cardNumber: true,
      playerFirstName: true,
      playerLastName: true,
    },
  });

  if (!card) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Add Copy</h1>
          <p className="mt-1 text-sm text-slate-700">
            {card.year} {card.playerFirstName} {card.playerLastName} · {card.manufacturer} {card.set}
            {card.subset ? ` (${card.subset})` : ""} #{card.cardNumber}
          </p>
        </div>

        <Link
          href={`/cards/${card.id}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
        >
          Back
        </Link>
      </div>

      <form action={addCopy.bind(null, card.id)} className="mt-6 grid gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Flags</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <CheckRow name="isRookie" label="Rookie" />
            <CheckRow name="isNumbered" label="Numbered" />
            <CheckRow name="graded" label="Graded" />
            <CheckRow name="hasAutograph" label="Autograph" />
            <CheckRow name="hasMemorabilia" label="Memorabilia" />
            <CheckRow name="isPop1" label="Pop 1" />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Parallel and Numbering</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Parallel</Label>
              <TextInput name="parallelKey" placeholder="Refractor, Prizm, Mojo" />
            </label>

            <label className="block">
              <Label>Parallel Color</Label>
              <TextInput name="parallelColor" placeholder="Gold, Blue, Black" />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <Label>Serial This</Label>
                <TextInput name="serialThis" type="number" placeholder="17" />
              </label>
              <label className="block">
                <Label>Serial Total</Label>
                <TextInput name="serialTotal" type="number" placeholder="99" />
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Grading</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Company</Label>
              <TextInput name="gradingCompany" placeholder="PSA, SGC, BGS" />
            </label>
            <label className="block">
              <Label>Grade</Label>
              <TextInput name="grade" placeholder="7, 8, 9, 10" />
            </label>
            <label className="block">
              <Label>Auto Grade</Label>
              <TextInput name="autoGrade" placeholder="10" />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Cert #</Label>
              <TextInput name="certNumber" placeholder="12345678" />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Auto and Memorabilia Details</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Autograph Type</Label>
              <TextInput name="autographType" placeholder="On-card or sticker" />
            </label>
            <label className="block">
              <Label>Autograph Signer</Label>
              <TextInput name="autographSigner" placeholder="If not the player" />
            </label>

            <label className="block">
              <Label>Memorabilia Type</Label>
              <TextInput name="memorabiliaType" placeholder="Jersey, patch, bat, tag" />
            </label>
            <label className="block sm:col-span-2 lg:col-span-2">
              <Label>Memorabilia Use</Label>
              <TextInput
                name="memorabiliaUse"
                placeholder="Game-used, player-worn, event-worn, not specified"
              />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Storage and Condition</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <Label>Storage Location</Label>
              <TextInput name="storageLocation" placeholder="Box 3, Binder A, Safe" />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <Label>Condition Notes</Label>
              <TextInput name="conditionNotes" placeholder="Centering, corners, surface, etc." />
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
              <TextInput name="purchaseSource" placeholder="eBay, show, shop" />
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
            href={`/cards/${card.id}`}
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
