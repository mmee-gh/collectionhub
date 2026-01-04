// app/tools/cardsList.tsx
import Link from "next/link";
import Searchbar from "@/app/tools/searchbar";

type SelectedFilters = {
  sports: string[];
  leagues: string[];
  manufacturers: string[];
  teams: string[];
  players: string[];
  graded: boolean;
  auto: boolean;
  rookie: boolean;
  patch: boolean;
};

type CardRow = {
  id: number;
  year: number;
  playerFirstName: string | null;
  playerLastName: string | null;
  manufacturer: string | null;
  set: string | null;
  subset: string | null;
  cardNumber: string | null;
  sport: string | null;
  team: string | null;
  league: string | null;
  copies: Array<{ id: number }>;
};

type Props = {
  cards: CardRow[];
  q: string;
  limit: number;
  selected: SelectedFilters;
  onDelete?: (formData: FormData) => Promise<void>;
};

export default function CardsList({ cards, q, limit, selected, onDelete }: Props) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Cards</h1>
          <p className="mt-1 text-sm text-slate-600">Checklist cards with owned copies.</p>
        </div>

        <Link
          href="/cards/new"
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          Add Card
        </Link>
      </div>

      <Searchbar
        q={q}
        limit={limit}
        sports={selected.sports}
        leagues={selected.leagues}
        manufacturers={selected.manufacturers}
        teams={selected.teams}
        players={selected.players}
        gradedOnly={selected.graded}
        autoOnly={selected.auto}
        rookieOnly={selected.rookie}
        patchOnly={selected.patch}
      />

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {cards.length === 0 ? (
          <div className="p-6 text-sm text-slate-700">
            {q ? (
              <>
                No cards found for <span className="font-medium">{q}</span>.
              </>
            ) : (
              "No cards yet."
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {cards.map((c) => (
              <li key={c.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <Link href={`/cards/${c.id}`} className="block flex-1 hover:opacity-95">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="font-semibold text-slate-900">
                        {c.year} {c.playerFirstName} {c.playerLastName}
                      </div>
                      <div className="text-sm text-slate-600">Copies: {c.copies.length}</div>
                    </div>

                    <div className="mt-1 text-sm text-slate-700">
                      {c.manufacturer} {c.set}
                      {c.subset ? ` (${c.subset})` : ""} #{c.cardNumber}
                    </div>

                    <div className="mt-1 text-xs text-slate-500">
                      {c.sport}
                      {c.team ? `, ${c.team}` : ""}
                      {c.league ? `, ${c.league}` : ""}
                    </div>
                  </Link>

                  {onDelete ? (
                    <form action={onDelete} className="shrink-0">
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </form>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
