// app/page.tsx
import Link from "next/link";

export const runtime = "nodejs";

type Category = {
  name: string;
  href: string;
  tone: "dark" | "light";
  iconSrc: string;
  summary: string;
};

const CATEGORIES: Category[] = [
  {
    name: "Sports Cards",
    href: "/cards",
    tone: "dark",
    iconSrc: "/icons/CardsIconBtn.png",
    summary:
      "Browse, search, and track individual cards across sets and eras. Store grading details, parallels, and your all in cost, and keep a clean record of what is raw versus slabbed.",
  },
  {
    name: "Sports Memorbenlia",
    href: "/memorabilia",
    tone: "light",
    iconSrc: "/icons/SportsMemoIconBtn.png",
    summary:
      "Catalog autographs, tickets, photos, programs, and relic style items. Track authentication, inscription notes, and display or storage location so nothing gets lost in the shuffle.",
  },
  {
    name: "Books",
    href: "/books",
    tone: "light",
    iconSrc: "/icons/BooksIconBtn.png",
    summary:
      "Maintain a library record with edition details, printing notes, and provenance. Capture dust jacket condition, signatures, and acquisition history, and keep high quality reference photos.",
  },
  {
    name: "Movies",
    href: "/movies",
    tone: "light",
    iconSrc: "/icons/MoviesIconBtn.png",
    summary:
      "Track posters, lobby cards, press kits, and related paper. Record dimensions, restoration notes, framing details, and where each piece is stored or displayed.",
  },
  {
    name: "Historical",
    href: "/historical",
    tone: "light",
    iconSrc: "/icons/HistoricalIconBtn.png",
    summary:
      "Organize documents, artifacts, medals, ephemera, and other historical pieces. Store context, dating, provenance, and any supporting references so the story stays attached to the item.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="space-y-6">
        {CATEGORIES.map((c) => {
          const panel =
            c.tone === "dark"
              ? "bg-slate-950 text-white border-slate-950"
              : "bg-white text-slate-900 border-slate-200";

          const sub = c.tone === "dark" ? "text-slate-300" : "text-slate-600";

          return (
            <Link key={c.name} href={c.href} className="group block" aria-label={c.name}>
              <div className="flex items-stretch gap-6">
                <div className="w-[260px] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="h-[170px] w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.iconSrc} alt="" className="h-full w-full object-contain p-4" />
                  </div>
                </div>

                <div
                  className={[
                    "flex-1 rounded-2xl border shadow-sm",
                    panel,
                    "transition-colors",
                    "group-hover:border-slate-300",
                  ].join(" ")}
                >
                  <div className="p-6">
                    <div className="text-sm font-semibold text-red-600">Category Details</div>
                    <div className="mt-2 text-lg font-semibold">{c.name}</div>
                    <div className={`mt-1 text-sm leading-6 ${sub}`}>{c.summary}</div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
