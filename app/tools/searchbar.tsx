// app/tools/searchbar.tsx
import Link from "next/link";

type Props = {
  q: string;
  action?: string;

  limit: number;
  sports: string[];
  leagues: string[];
  manufacturers: string[];
  teams: string[];
  players: string[];

  gradedOnly: boolean;
  autoOnly: boolean;
  rookieOnly: boolean;
  patchOnly: boolean;
};

export default function Searchbar({
  q,
  action = "/cards",
  limit,
  sports,
  leagues,
  manufacturers,
  teams,
  players,
  gradedOnly,
  autoOnly,
  rookieOnly,
  patchOnly,
}: Props) {
  return (
    <form method="get" action={action} className="mt-6 flex flex-wrap items-center gap-2">
      <input
        name="q"
        defaultValue={q}
        placeholder="Search player, set, manufacturer, year, card #..."
        className="w-full flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:min-w-[420px]"
      />

      <input type="hidden" name="limit" value={String(limit)} />

      {sports.map((v) => (
        <input key={`sport-${v}`} type="hidden" name="sport" value={v} />
      ))}
      {leagues.map((v) => (
        <input key={`league-${v}`} type="hidden" name="league" value={v} />
      ))}
      {manufacturers.map((v) => (
        <input key={`manufacturer-${v}`} type="hidden" name="manufacturer" value={v} />
      ))}
      {teams.map((v) => (
        <input key={`team-${v}`} type="hidden" name="team" value={v} />
      ))}
      {players.map((v) => (
        <input key={`player-${v}`} type="hidden" name="player" value={v} />
      ))}

      {gradedOnly ? <input type="hidden" name="graded" value="1" /> : null}
      {autoOnly ? <input type="hidden" name="auto" value="1" /> : null}
      {rookieOnly ? <input type="hidden" name="rookie" value="1" /> : null}
      {patchOnly ? <input type="hidden" name="patch" value="1" /> : null}

      <button
        type="submit"
        className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
      >
        Search
      </button>

      <Link
        href={action}
        className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
      >
        Clear
      </Link>
    </form>
  );
}
