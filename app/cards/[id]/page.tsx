// app/cards/[id]/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import fs from "fs/promises";
import path from "path";
import CopyGalleryClient from "./CopyGalleryClient";
import CopyBadges from "@/app/tools/CopyBadges";
import { getCopyBadges } from "@/app/tools/getCopyBadges";

export const runtime = "nodejs";

type Props = { params: Promise<{ id: string }> };

async function safeUnlinkPublicFile(filePath: string) {
  try {
    if (!filePath.startsWith("/uploads/cards/")) return;
    const abs = path.join(process.cwd(), "public", filePath);
    await fs.unlink(abs);
  } catch {
    // ignore
  }
}

function psaCertUrl(certNumber: string) {
  return `https://www.psacard.com/cert/${certNumber}/psa`;
}

function copyTitleParts(card: any, c: any, rawLabel: string) {
  const parts: string[] = [];

  if (card?.year) parts.push(String(card.year));

  const player = [card?.playerFirstName, card?.playerLastName].filter(Boolean).join(" ");
  if (player) parts.push(player);

  if (card?.manufacturer) parts.push(card.manufacturer);
  if (card?.set) parts.push(card.set);
  if (card?.subset) parts.push(card.subset);

  const base = parts.join(" ");

  if (!c?.graded) {
    return { base, gradeStr: "", certNumber: "", isPSA: false, rawLabel };
  }

  const gradeStr = `${c?.gradingCompany ?? ""} ${c?.grade ?? ""}`.trim();
  const certNumber = typeof c?.certNumber === "string" ? c.certNumber.trim() : "";
  const isPSA = c?.gradingCompany === "PSA" && !!certNumber;

  return { base, gradeStr, certNumber, isPSA, rawLabel: "" };
}

async function deleteCard(cardId: number) {
  "use server";

  const images = await prisma.image.findMany({
    where: { cardCopy: { cardId } },
    select: { filePath: true },
  });

  await prisma.card.delete({ where: { id: cardId } });

  for (const img of images) {
    await safeUnlinkPublicFile(img.filePath);
  }

  revalidatePath("/cards");
  redirect("/cards");
}

async function deleteCopy(cardId: number, copyId: number) {
  "use server";

  const images = await prisma.image.findMany({
    where: { cardCopyId: copyId },
    select: { filePath: true },
  });

  await prisma.cardCopy.delete({ where: { id: copyId } });

  for (const img of images) {
    await safeUnlinkPublicFile(img.filePath);
  }

  revalidatePath(`/cards/${cardId}`);
  revalidatePath("/cards");
  redirect(`/cards/${cardId}`);
}

export default async function CardDetailPage({ params }: Props) {
  const { id } = await params;
  const cardId = Number(id);
  if (!Number.isFinite(cardId)) notFound();

  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: {
      copies: {
        orderBy: { createdAt: "desc" },
        include: { images: true },
      },
    },
  });

  if (!card) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Card Detail
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {card.year} {card.playerFirstName} {card.playerLastName}
          </h1>
          <div className="mt-1 text-sm text-slate-700">
            {card.manufacturer} {card.set}
            {card.subset ? ` (${card.subset})` : ""} #{card.cardNumber}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {card.sport}
            {card.team ? ` · ${card.team}` : ""}
            {card.league ? ` · ${card.league}` : ""}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/cards/${card.id}/add-copy`}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Add Copy
          </Link>
          <Link
            href={`/cards/${card.id}/edit`}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Edit Card
          </Link>
          <form action={deleteCard.bind(null, card.id)}>
            <button
              type="submit"
              className="rounded-md border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
            >
              Delete
            </button>
          </form>
          <Link
            href="/cards"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
          >
            Back
          </Link>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Copies</h2>
            <p className="mt-1 text-sm text-slate-600">Owned copies, images, and attributes.</p>
          </div>
          <div className="text-sm text-slate-600">Total: {card.copies.length}</div>
        </div>

        {card.copies.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-sm">
            No copies yet.
          </div>
        ) : (
          <div className="mt-4 grid gap-4">
            {card.copies.map((c, idx) => {
              const copyNum = card.copies.length - idx;
              const title = copyTitleParts(card, c, `Raw Copy #${copyNum}`);
              const badges = getCopyBadges(c);

              const galleryImages = (c.images ?? [])
                .map((im: any) => ({
                  src: im.filePath as string,
                  alt: `${card.year} ${card.playerFirstName ?? ""} ${card.playerLastName ?? ""}`.trim(),
                }))
                .filter((im: any) => typeof im.src === "string" && im.src.length > 0);

              return (
                <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CopyBadges badges={badges} className="mb-2" size={56} />

                      <div className="font-medium text-slate-900">
                        {title.base}
                        {title.rawLabel ? ` ${title.rawLabel}` : ""}
                        {title.gradeStr ? ` ${title.gradeStr}` : ""}
                        {title.certNumber ? (
                          <>
                            {" • "}
                            {title.isPSA ? (
                              <a
                                href={psaCertUrl(title.certNumber)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-700 hover:underline"
                              >
                                Cert {title.certNumber}
                              </a>
                            ) : (
                              `Cert ${title.certNumber}`
                            )}
                          </>
                        ) : null}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        Added {new Date(c.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/cards/copies/${c.id}/images`}
                        className="inline-flex rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
                      >
                        Manage Images
                      </Link>
                      <Link
                        href={`/cards/copies/${c.id}/edit`}
                        className="inline-flex rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-100"
                      >
                        Edit Copy
                      </Link>
                      <form action={deleteCopy.bind(null, card.id, c.id)}>
                        <button
                          type="submit"
                          className="inline-flex rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 shadow-sm hover:bg-rose-50"
                        >
                          Delete Copy
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <span className="font-medium text-slate-700">Parallel:</span>{" "}
                      {c.parallelKey ? c.parallelKey : "N/A"}
                      {c.parallelColor ? ` (${c.parallelColor})` : ""}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Numbered:</span>{" "}
                      {c.isNumbered && c.serialThis && c.serialTotal ? `${c.serialThis}/${c.serialTotal}` : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Rookie:</span> {c.isRookie ? "Yes" : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Autograph:</span>{" "}
                      {c.hasAutograph ? c.autographType || "Yes" : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Memorabilia:</span>{" "}
                      {c.hasMemorabilia ? `${c.memorabiliaType ?? ""} ${c.memorabiliaUse ?? ""}`.trim() : "No"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Graded:</span>{" "}
                      {c.graded ? `${c.gradingCompany ?? ""} ${c.grade ?? ""}`.trim() : "No"}
                    </div>

                    {c.graded && c.certNumber && (
                      <div>
                        <span className="font-medium text-slate-700">Cert:</span>{" "}
                        {c.gradingCompany === "PSA" ? (
                          <a
                            href={psaCertUrl(String(c.certNumber))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-700 hover:underline"
                          >
                            {c.certNumber}
                          </a>
                        ) : (
                          c.certNumber
                        )}
                      </div>
                    )}

                    <div>
                      <span className="font-medium text-slate-700">Purchase:</span>{" "}
                      {c.purchasePrice != null ? `$${c.purchasePrice}` : "N/A"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Storage:</span> {c.storageLocation ?? "N/A"}
                    </div>

                    <div>
                      <span className="font-medium text-slate-700">Images:</span> {c.images.length}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <CopyGalleryClient images={galleryImages} className="justify-start" thumbSize={150} />
                  </div>

                  {c.notes && (
                    <div className="mt-3 text-sm text-slate-700">
                      <span className="font-medium text-slate-700">Notes:</span> {c.notes}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
