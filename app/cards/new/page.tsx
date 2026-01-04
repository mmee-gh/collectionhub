// app/cards/new/page.tsx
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

async function createCard(formData: FormData) {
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

  const created = await prisma.card.create({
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
    select: { id: true },
  });

  redirect(`/cards/${created.id}/add-copy`);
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

export default function NewCardPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Add Card</h1>
            <p className="mt-1 text-sm text-slate-600">
              This step creates the checklist card. Next step is adding your first copy.
            </p>
          </div>
          <Link
            href="/cards"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Back
          </Link>
        </div>

        <form action={createCard} className="mt-6 grid gap-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900">Checklist Card</h2>
              <span className="text-xs text-slate-500">Fields marked * are required</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block">
                <Label>Sport*</Label>
                <TextInput name="sport" required placeholder="Baseball" />
              </label>

              <label className="block">
                <Label>Year*</Label>
                <TextInput name="year" type="number" required placeholder="2004" />
              </label>

              <label className="block">
                <Label>Manufacturer*</Label>
                <TextInput name="manufacturer" required placeholder="Topps" />
              </label>

              <label className="block">
                <Label>Set*</Label>
                <TextInput name="set" required placeholder="Pristine" />
              </label>

              <label className="block">
                <Label>Subset</Label>
                <TextInput name="subset" placeholder="" />
              </label>

              <label className="block">
                <Label>Card Number*</Label>
                <TextInput name="cardNumber" required placeholder="13" />
              </label>

              <label className="block">
                <Label>Player First</Label>
                <TextInput name="playerFirstName" placeholder="Mike" />
              </label>

              <label className="block">
                <Label>Player Last*</Label>
                <TextInput name="playerLastName" required placeholder="Piazza" />
              </label>

              <label className="block">
                <Label>League</Label>
                <TextInput name="league" placeholder="MLB" />
              </label>

              <label className="block">
                <Label>Team</Label>
                <TextInput name="team" placeholder="Mets" />
              </label>

              <label className="block">
                <Label>Position</Label>
                <TextInput name="position" placeholder="C" />
              </label>

              <label className="block sm:col-span-2 lg:col-span-3">
                <Label>Notes</Label>
                <TextInput name="notes" placeholder="" />
              </label>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/cards"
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
