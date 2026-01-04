// app/api/books/copies/[copyId]/images/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { randomUUID } from "crypto";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs";

function s(v: FormDataEntryValue | null) {
  return typeof v === "string" ? v.trim() : "";
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function saveFileToPublicUploads(file: File) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = (() => {
    const name = file.name || "";
    const fromName = path.extname(name).toLowerCase();
    if (fromName) return fromName;

    const mt = (file.type || "").toLowerCase();
    if (mt === "image/jpeg") return ".jpg";
    if (mt === "image/png") return ".png";
    if (mt === "image/webp") return ".webp";
    return ".bin";
  })();

  const filename = `${randomUUID()}${ext}`;

  const relDir = path.join("uploads", "books");
  const absDir = path.join(process.cwd(), "public", relDir);
  await ensureDir(absDir);

  const absPath = path.join(absDir, filename);
  await fs.writeFile(absPath, buffer);

  return `/${relDir.replaceAll("\\", "/")}/${filename}`;
}

function parseCopyIdFromUrl(req: Request) {
  const url = new URL(req.url);
  const parts = url.pathname.split("/").filter(Boolean);
  // expected: api / books / copies / {copyId} / images
  const i = parts.indexOf("copies");
  if (i >= 0 && parts[i + 1]) return parts[i + 1];
  return undefined;
}

export async function POST(req: Request, ctx: any) {
  const maybeParams = ctx?.params;
  const params =
    maybeParams && typeof maybeParams.then === "function" ? await maybeParams : maybeParams;

  const copyIdRaw = params?.copyId ?? parseCopyIdFromUrl(req);
  const copyId = Number(copyIdRaw);

  if (!Number.isFinite(copyId)) {
    return NextResponse.json(
      { ok: false, error: `Bad copyId: ${String(copyIdRaw)}` },
      { status: 400 }
    );
  }

  const formData = await req.formData();

  const label = s(formData.get("label")) || null;
  const files = formData.getAll("files").filter((x) => x instanceof File) as File[];
  const usable = files.filter((f) => (f.size ?? 0) > 0);

  if (usable.length === 0) {
    return NextResponse.json({ ok: false, error: "No files" }, { status: 400 });
  }

  const exists = await prisma.bookCopy.findUnique({
    where: { id: copyId },
    select: { id: true },
  });
  if (!exists) {
    return NextResponse.json({ ok: false, error: "Copy not found" }, { status: 404 });
  }

  const existingCount = await prisma.bookImage.count({ where: { bookCopyId: copyId } });

  let idx = 0;
  for (const file of usable) {
    const filePath = await saveFileToPublicUploads(file);
    await prisma.bookImage.create({
      data: {
        bookCopyId: copyId,
        filePath,
        label,
        sortOrder: existingCount + idx,
      },
    });
    idx += 1;
  }

  return NextResponse.json({ ok: true });
}
