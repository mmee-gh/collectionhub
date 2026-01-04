// app/cards/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import fs from "fs/promises";
import path from "path";
import type { Prisma } from "@prisma/client";
import FilterSidebar from "@/app/tools/filterSidebar";

export const runtime = "nodejs";

type SearchParams = {
  q?: string | string[];
  limit?: string | string[];

  sport?: string | string[];
  league?: string | string[];
  manufacturer?: string | string[];
  team?: string | string[];
  player?: string | string[];

  graded?: string | string[];
  auto?: string | string[];
  rookie?: string | string[];
  patch?: string | string[];

  pop1?: string | string[];
  oneofone?: string | string[];
};

type Props = {
  searchParams?: Promise<SearchParams>;
};

function norm(v: unknown) {
  return typeof v === "string" ? v.trim() : "";
}

function asOne(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function asMany(v: string | string[] | undefined) {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function parseLimit(v: string | undefined) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 200;
  return Math.max(1, Math.min(2000, Math.floor(n)));
}

async function safeUnlinkPublicFile(filePath: string) {
  try {
    if (!filePath.startsWith("/uploads/cards/")) return;
    const abs = path.join(process.cwd(), "public", filePath);
    await fs.unlink(abs);
  } catch {
    // ignore
  }
}

async function deleteCard(formData: FormData) {
  "use server";

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" ? Number(idRaw) : NaN;
  if (!Number.isFinite(id)) return;

  const images = await prisma.image.findMany({
    where: { cardCopy: { cardId: id } },
    select: { filePath: true },
  });

  await prisma.card.delete({ where: { id } });

  for (const img of images) {
    await safeUnlinkPublicFile(img.filePath);
  }

  revalidatePath("/cards");
  redirect("/cards");
}

export default async function CardsPage({ searchParams }: Props) {
  const sp = searchParams ? await searchParams : undefined;

  const qRaw = asOne(sp?.q);
  const q = norm(qRaw);

  const limit = parseLimit(asOne(sp?.limit));

  const sports = asMany(sp?.sport);
  const leagues = asMany(sp?.league);
  const manufacturers = asMany(sp?.manufacturer);
  const teams = asMany(sp?.team);
  const players = asMany(sp?.player);

  const gradedOnly = asOne(sp?.graded) === "1";
  const autoOnly = asOne(sp?.auto) === "1";
  const rookieOnly = asOne(sp?.rookie) === "1";
  const patchOnly = asOne(sp?.patch) === "1";
  const pop1Only = asOne(sp?.pop1) === "1";
  const oneofoneOnly = asOne(sp?.oneofone) === "1";

  const textWhere: Prisma.CardWhereInput | undefined = q
    ? {
        OR: [
          { playerFirstName: { contains: q } },
          { playerLastName: { contains: q } },
          { manufacturer: { contains: q } },
          { set: { contains: q } },
          { subset: { contains: q } },
          { cardNumber: { contains: q } },
          { sport: { contains: q } },
          { team: { contains: q } },
          { league: { contains: q } },
          ...(Number.isFinite(Number(q)) ? [{ year: Number(q) }] : []),
        ],
      }
    : undefined;

  const andFilters: Prisma.CardWhereInput[] = [];
  if (sports.length) andFilters.push({ sport: { in: sports } });
  if (leagues.length) andFilters.push({ league: { in: leagues } });
  if (manufacturers.length) andFilters.push({ manufacturer: { in: manufacturers } });
  if (teams.length) andFilters.push({ team: { in: teams } });

  if (players.length) {
    const ors: Prisma.CardWhereInput[] = [];
    for (const p of players) {
      const [first, last] = p.split("|");
      if (last) ors.push({ playerFirstName: first ?? "", playerLastName: last ?? "" });
    }
    if (ors.length) andFilters.push({ OR: ors });
  }

  if (gradedOnly) andFilters.push({ copies: { some: { graded: true } } });
  if (autoOnly) andFilters.push({ copies: { some: { hasAutograph: true } } });
  if (rookieOnly) andFilters.push({ copies: { some: { isRookie: true } } });

  if (patchOnly) {
    andFilters.push({
      copies: {
        some: {
          hasMemorabilia: true,
          OR: [{ memorabiliaType: { contains: "patch" } }, { memorabiliaUse: { contains: "patch" } }],
        },
      },
    });
  }

  if (pop1Only) andFilters.push({ copies: { some: { isPop1: true } } });

  if (oneofoneOnly) {
    andFilters.push({
      copies: {
        some: {
          isNumbered: true,
          serialTotal: 1,
        },
      },
    });
  }

  const where: Prisma.CardWhereInput | undefined =
    textWhere || andFilters.length
      ? {
          AND: [...(textWhere ? [textWhere] : []), ...andFilters],
        }
      : undefined;

  const [cards, facetSports, facetLeagues, facetManufacturers, facetTeams, facetPlayers] =
    await Promise.all([
      prisma.card.findMany({
        where,
        take: limit,
        orderBy: [{ year: "desc" }, { playerLastName: "asc" }, { playerFirstName: "asc" }],
        include: { copies: true },
      }),

      prisma.card.findMany({
        distinct: ["sport"],
        select: { sport: true },
        orderBy: { sport: "asc" },
      }),

      prisma.card.findMany({
        distinct: ["league"],
        select: { league: true },
        orderBy: { league: "asc" },
      }),

      prisma.card.findMany({
        distinct: ["manufacturer"],
        select: { manufacturer: true },
        orderBy: { manufacturer: "asc" },
      }),

      prisma.card.findMany({
        distinct: ["team"],
        select: { team: true },
        orderBy: { team: "asc" },
      }),

      prisma.card.findMany({
        distinct: ["playerLastName", "playerFirstName"],
        select: { playerFirstName: true, playerLastName: true },
        orderBy: [{ playerLastName: "asc" }, { playerFirstName: "asc" }],
      }),
    ]);

  const sportsList = facetSports.map((x) => x.sport).filter((v): v is string => !!v);
  const leaguesList = facetLeagues.map((x) => x.league).filter((v): v is string => !!v);
  const manufacturersList = facetManufacturers.map((x) => x.manufacturer).filter((v): v is string => !!v);
  const teamsList = facetTeams.map((x) => x.team).filter((v): v is string => !!v);
  const playersList = facetPlayers
    .map((p) => ({
      value: `${p.playerFirstName ?? ""}|${p.playerLastName ?? ""}`,
      label: `${p.playerFirstName ?? ""} ${p.playerLastName ?? ""}`.trim(),
    }))
    .filter((p) => p.label.length > 0);

  return (
    <div className="flex gap-6">
      <FilterSidebar
        q={q}
        limit={limit}
        facets={{
          sports: sportsList,
          leagues: leaguesList,
          manufacturers: manufacturersList,
          teams: teamsList,
          players: playersList,
        }}
        selected={{
          sports,
          leagues,
          manufacturers,
          teams,
          players,
          graded: gradedOnly,
          auto: autoOnly,
          rookie: rookieOnly,
          patch: patchOnly,
          pop1: pop1Only,
          oneofone: oneofoneOnly,
        }}
      />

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

        <form method="get" action="/cards" className="mt-6 flex flex-wrap items-center gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search player, set, manufacturer, year, card #..."
            className="w-full flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:min-w-105"
          />

          <input type="hidden" name="limit" value={String(limit)} />
          {sports.map((v) => <input key={`sport-${v}`} type="hidden" name="sport" value={v} />)}
          {leagues.map((v) => <input key={`league-${v}`} type="hidden" name="league" value={v} />)}
          {manufacturers.map((v) => <input key={`manufacturer-${v}`} type="hidden" name="manufacturer" value={v} />)}
          {teams.map((v) => <input key={`team-${v}`} type="hidden" name="team" value={v} />)}
          {players.map((v) => <input key={`player-${v}`} type="hidden" name="player" value={v} />)}

          {gradedOnly ? <input type="hidden" name="graded" value="1" /> : null}
          {autoOnly ? <input type="hidden" name="auto" value="1" /> : null}
          {rookieOnly ? <input type="hidden" name="rookie" value="1" /> : null}
          {patchOnly ? <input type="hidden" name="patch" value="1" /> : null}
          {pop1Only ? <input type="hidden" name="pop1" value="1" /> : null}
          {oneofoneOnly ? <input type="hidden" name="oneofone" value="1" /> : null}

          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Search
          </button>

          <Link
            href="/cards"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Clear
          </Link>
        </form>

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

                    <form action={deleteCard} className="shrink-0">
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
