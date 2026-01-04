// app/cards/[id]/edit/page.tsx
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

async function updateCard(cardId: number, formData: FormData) {
  "use server";

  const sport = s(formData.get("sport"));
  const year = i(formData.get("year"));
  const manufacturer = s(formData.get("manufacturer"));
  const set = s(formData.get("set"));
  const cardNumber = s(formData.get("cardNumber"));
  const playerFirstName = s(formData.get("playerFirstName"));
  const playerLastName = s(formData.get("playerLastName"));

  if (!sport || !year || !manufacturer || !set || !cardNumber || !playerLastName) {
    throw new Error("Missing required fields.");
  }

  await prisma.card.update({
    where: { id: cardId },
    data: {
      sport,
      year,
      manufacturer,
      set,
      cardNumber,
      playerFirstName,
      playerLastName,
      league: s(formData.get("league")) || null,
      team: s(formData.get("team")) || null,
      position: s(formData.get("position")) || null,
      subset: s(formData.get("subset")) || null,
      notes: s(formData.get("notes")) || null,
    },
  });

  revalidatePath(`/cards/${cardId}`);
  revalidatePath("/cards");
  redirect(`/cards/${cardId}`);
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

export default async function EditCardPage({ params }: Props) {
  const { id } = await params;
  const cardId = Number(id);
  if (!Number.isFinite(cardId)) notFound();

  const card = await prisma.card.findUnique({
    where: { id: cardId },
  });

  if (!card) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Edit Card</h1>
          <p className="mt-1 text-sm text-slate-700">
            This edits the checklist record (the parent card), not an individual owned copy.
          </p>
        </div>

        <Link
          href={`/cards/${cardId}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
        >
          Back
        </Link>
      </div>

      <form action={updateCard.bind(null, cardId)} className="mt-6 grid gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <Label>Sport</Label>
              <TextInput name="sport" defaultValue={card.sport ?? ""} required />
            </label>

            <label className="block">
              <Label>Year</Label>
              <TextInput name="year" type="number" defaultValue={card.year ?? ""} required />
            </label>

            <label className="block">
              <Label>Manufacturer</Label>
              <TextInput name="manufacturer" defaultValue={card.manufacturer ?? ""} required />
            </label>

            <label className="block">
              <Label>Set</Label>
              <TextInput name="set" defaultValue={card.set ?? ""} required />
            </label>

            <label className="block">
              <Label>Subset</Label>
              <TextInput name="subset" defaultValue={card.subset ?? ""} />
            </label>

            <label className="block">
              <Label>Card #</Label>
              <TextInput name="cardNumber" defaultValue={card.cardNumber ?? ""} required />
            </label>

            <label className="block">
              <Label>Player First Name</Label>
              <TextInput name="playerFirstName" defaultValue={card.playerFirstName ?? ""} />
            </label>

            <label className="block">
              <Label>Player Last Name</Label>
              <TextInput name="playerLastName" defaultValue={card.playerLastName ?? ""} required />
            </label>

            <label className="block">
              <Label>Team</Label>
              <TextInput name="team" defaultValue={card.team ?? ""} />
            </label>

            <label className="block">
              <Label>League</Label>
              <TextInput name="league" defaultValue={card.league ?? ""} />
            </label>

            <label className="block">
              <Label>Position</Label>
              <TextInput name="position" defaultValue={card.position ?? ""} />
            </label>

            <label className="block sm:col-span-2">
              <Label>Notes</Label>
              <TextArea name="notes" defaultValue={card.notes ?? ""} rows={5} />
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <Link
              href={`/cards/${cardId}`}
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
