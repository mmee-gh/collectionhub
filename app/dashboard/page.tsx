// app/dashboard/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

function money(n: number) {
  if (!Number.isFinite(n)) return "$0";
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

function num(n: number) {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString();
}

function pct(n: number) {
  if (!Number.isFinite(n)) return "0%";
  return `${(n * 100).toFixed(1)}%`;
}

type CopyRow = {
  id: number;
  estimatedValue: number | null;
  allInCost: number | null;
  purchasePrice: number | null;

  graded: boolean;
  gradingCompany: string | null;
  grade: string | null;

  hasAutograph: boolean;
  isPop1: boolean;
  isRookie: boolean;

  card: {
    sport: string;
    playerFirstName: string;
    playerLastName: string;
  };
};

export default async function DashboardPage() {
  const copies = (await prisma.cardCopy.findMany({
    select: {
      id: true,
      estimatedValue: true,
      allInCost: true,
      purchasePrice: true,

      graded: true,
      gradingCompany: true,
      grade: true,

      hasAutograph: true,
      isPop1: true,
      isRookie: true,

      card: {
        select: {
          sport: true,
          playerFirstName: true,
          playerLastName: true,
        },
      },
    },
  })) as CopyRow[];

  const totalCopies = copies.length;

  let totalEstimated = 0;
  let totalAllIn = 0;
  let totalPurchase = 0;

  let hasEstimatedCount = 0;
  let hasAllInCount = 0;
  let hasPurchaseCount = 0;

  let autoCount = 0;
  let pop1Count = 0;
  let rookieCount = 0;
  let gradedCount = 0;

  const bySport = new Map<string, { count: number; est: number; allIn: number }>();
  const byPlayer = new Map<string, { count: number; est: number; allIn: number }>();

  const grading = new Map<string, Map<string, number>>();

  for (const c of copies) {
    if (c.hasAutograph) autoCount += 1;
    if (c.isPop1) pop1Count += 1;
    if (c.isRookie) rookieCount += 1;
    if (c.graded) gradedCount += 1;

    const ev = typeof c.estimatedValue === "number" ? c.estimatedValue : 0;
    const ai = typeof c.allInCost === "number" ? c.allInCost : 0;
    const pp = typeof c.purchasePrice === "number" ? c.purchasePrice : 0;

    if (typeof c.estimatedValue === "number") hasEstimatedCount += 1;
    if (typeof c.allInCost === "number") hasAllInCount += 1;
    if (typeof c.purchasePrice === "number") hasPurchaseCount += 1;

    totalEstimated += ev;
    totalAllIn += ai;
    totalPurchase += pp;

    const sport = (c.card?.sport || "").trim() || "Unknown";
    const playerName =
      `${(c.card?.playerFirstName || "").trim()} ${(c.card?.playerLastName || "").trim()}`
        .trim() || "Unknown";

    const sRow = bySport.get(sport) || { count: 0, est: 0, allIn: 0 };
    sRow.count += 1;
    sRow.est += ev;
    sRow.allIn += ai;
    bySport.set(sport, sRow);

    const pRow = byPlayer.get(playerName) || { count: 0, est: 0, allIn: 0 };
    pRow.count += 1;
    pRow.est += ev;
    pRow.allIn += ai;
    byPlayer.set(playerName, pRow);

    if (c.graded) {
      const company = (c.gradingCompany || "").trim() || "Unknown";
      const grade = (c.grade || "").trim() || "Unknown";
      const g1 = grading.get(company) || new Map<string, number>();
      g1.set(grade, (g1.get(grade) || 0) + 1);
      grading.set(company, g1);
    }
  }

  const avgEstimated = hasEstimatedCount ? totalEstimated / hasEstimatedCount : 0;
  const avgAllIn = hasAllInCount ? totalAllIn / hasAllInCount : 0;

  const deltaEstimatedVsAllIn = totalEstimated - totalAllIn;
  const roiEstimatedVsAllIn = totalAllIn > 0 ? totalEstimated / totalAllIn - 1 : 0;

  const sportsRows = Array.from(bySport.entries())
    .map(([sport, v]) => ({ sport, ...v }))
    .sort((a, b) => b.est - a.est);

  const playersRows = Array.from(byPlayer.entries())
    .map(([player, v]) => ({ player, ...v }))
    .sort((a, b) => b.est - a.est)
    .slice(0, 25);

  const gradingRows = Array.from(grading.entries()).flatMap(([company, grades]) => {
    return Array.from(grades.entries())
      .map(([grade, count]) => ({ company, grade, count }))
      .sort((a, b) => b.count - a.count);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Collection analytics and rollups.</p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/cards"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Back to Cards
          </Link>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-600">Total estimated value</div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">{money(totalEstimated)}</div>
          <div className="mt-1 text-xs text-slate-500">Avg (with value): {money(avgEstimated)}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-600">Total all-in cost</div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">{money(totalAllIn)}</div>
          <div className="mt-1 text-xs text-slate-500">Avg (with all-in): {money(avgAllIn)}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-600">Estimated minus all-in</div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">{money(deltaEstimatedVsAllIn)}</div>
          <div className="mt-1 text-xs text-slate-500">ROI: {pct(roiEstimatedVsAllIn)}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-600">Counts</div>
          <div className="mt-2 text-sm text-slate-900">
            Copies: <span className="font-semibold">{num(totalCopies)}</span>
          </div>
          <div className="mt-1 text-sm text-slate-900">
            Graded: <span className="font-semibold">{num(gradedCount)}</span>
          </div>
          <div className="mt-1 text-sm text-slate-900">
            Autos: <span className="font-semibold">{num(autoCount)}</span>
          </div>
          <div className="mt-1 text-sm text-slate-900">
            Pop 1: <span className="font-semibold">{num(pop1Count)}</span>
          </div>
          <div className="mt-1 text-sm text-slate-900">
            Rookies: <span className="font-semibold">{num(rookieCount)}</span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Value by sport</div>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Sport</th>
                  <th className="px-3 py-2 text-right font-semibold">Copies</th>
                  <th className="px-3 py-2 text-right font-semibold">Estimated</th>
                  <th className="px-3 py-2 text-right font-semibold">All-in</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sportsRows.map((r) => (
                  <tr key={r.sport}>
                    <td className="px-3 py-2 text-slate-900">{r.sport}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{num(r.count)}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{money(r.est)}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{money(r.allIn)}</td>
                  </tr>
                ))}
                {sportsRows.length === 0 ? (
                  <tr>
                    <td className="px-3 py-3 text-slate-600" colSpan={4}>
                      No data yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Top players by estimated value</div>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Player</th>
                  <th className="px-3 py-2 text-right font-semibold">Copies</th>
                  <th className="px-3 py-2 text-right font-semibold">Estimated</th>
                  <th className="px-3 py-2 text-right font-semibold">All-in</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {playersRows.map((r) => (
                  <tr key={r.player}>
                    <td className="px-3 py-2 text-slate-900">{r.player}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{num(r.count)}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{money(r.est)}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{money(r.allIn)}</td>
                  </tr>
                ))}
                {playersRows.length === 0 ? (
                  <tr>
                    <td className="px-3 py-3 text-slate-600" colSpan={4}>
                      No data yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="mt-3 text-xs text-slate-500">
            This is based on CardCopy.estimatedValue and CardCopy.allInCost where present.
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900">Grading distribution</div>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">Company</th>
                <th className="px-3 py-2 text-left font-semibold">Grade</th>
                <th className="px-3 py-2 text-right font-semibold">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {gradingRows.map((r, i) => (
                <tr key={`${r.company}-${r.grade}-${i}`}>
                  <td className="px-3 py-2 text-slate-900">{r.company}</td>
                  <td className="px-3 py-2 text-slate-700">{r.grade}</td>
                  <td className="px-3 py-2 text-right text-slate-700">{num(r.count)}</td>
                </tr>
              ))}
              {gradingRows.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-slate-600" colSpan={3}>
                    No graded copies yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
