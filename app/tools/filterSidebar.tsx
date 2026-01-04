// app/tools/filterSidebar.tsx
import Link from "next/link";

type Facets = {
  sports: string[];
  leagues: string[];
  manufacturers: string[];
  teams: string[];
  players: { value: string; label: string }[];
};

type Selected = {
  sports: string[];
  leagues: string[];
  manufacturers: string[];
  teams: string[];
  players: string[];
  graded: boolean;
  auto: boolean;
  rookie: boolean;
  patch: boolean;

  pop1: boolean;
  oneofone: boolean;
};

type Props = {
  q: string;
  limit: number;
  facets: Facets;
  selected: Selected;
};

function isChecked(arr: string[], v: string) {
  return arr.includes(v);
}

export default function FilterSidebar({ q, limit, facets, selected }: Props) {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <form
        method="get"
        action="/cards"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="text-sm font-semibold text-slate-900">Filters</div>

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">Limit results</div>
          <select
            name="limit"
            defaultValue={String(limit)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {[50, 100, 200, 500, 1000, 2000].map((n) => (
              <option key={n} value={String(n)}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <input type="hidden" name="q" value={q} />

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">Sport</div>
          <div className="mt-2 grid gap-1">
            {facets.sports.map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  name="sport"
                  value={v}
                  defaultChecked={isChecked(selected.sports, v)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="truncate">{v}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">League</div>
          <div className="mt-2 grid gap-1">
            {facets.leagues.map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  name="league"
                  value={v}
                  defaultChecked={isChecked(selected.leagues, v)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="truncate">{v}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">Manufacturer</div>
          <div className="mt-2 grid gap-1">
            {facets.manufacturers.map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  name="manufacturer"
                  value={v}
                  defaultChecked={isChecked(selected.manufacturers, v)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="truncate">{v}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">Team</div>
          <div className="mt-2 grid gap-1">
            {facets.teams.map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  name="team"
                  value={v}
                  defaultChecked={isChecked(selected.teams, v)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="truncate">{v}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">Player</div>
          <div className="mt-2 max-h-56 overflow-auto rounded-md border border-slate-200 p-2">
            <div className="grid gap-1">
              {facets.players.map((p) => (
                <label key={p.value} className="flex items-center gap-2 text-sm text-slate-800">
                  <input
                    type="checkbox"
                    name="player"
                    value={p.value}
                    defaultChecked={isChecked(selected.players, p.value)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span className="truncate">{p.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700">Copy attributes</div>
          <div className="mt-2 grid gap-1">
            <label className="flex items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                name="graded"
                value="1"
                defaultChecked={selected.graded}
                className="h-4 w-4 accent-emerald-600"
              />
              Graded
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                name="auto"
                value="1"
                defaultChecked={selected.auto}
                className="h-4 w-4 accent-emerald-600"
              />
              Auto
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                name="rookie"
                value="1"
                defaultChecked={selected.rookie}
                className="h-4 w-4 accent-emerald-600"
              />
              Rookie
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                name="patch"
                value="1"
                defaultChecked={selected.patch}
                className="h-4 w-4 accent-emerald-600"
              />
              Patch
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                name="oneofone"
                value="1"
                defaultChecked={selected.oneofone}
                className="h-4 w-4 accent-emerald-600"
              />
              1/1
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                name="pop1"
                value="1"
                defaultChecked={selected.pop1}
                className="h-4 w-4 accent-emerald-600"
              />
              Pop 1
            </label>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="submit"
            className="w-full rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Apply
          </button>
        </div>

        <div className="mt-2">
          <Link
            href="/cards"
            className="block w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-center text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Clear filters
          </Link>
        </div>
      </form>
    </aside>
  );
}
