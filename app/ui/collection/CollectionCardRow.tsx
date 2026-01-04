// app/ui/collection/CollectionCardRow.tsx
import Link from "next/link";
import React from "react";
import CopyBadges from "@/app/tools/CopyBadges";
import type { CopyBadge } from "@/app/tools/badges";

type Props = {
  id: number;
  title: string;
  subtitle?: string;
  badges?: CopyBadge[];
  thumbSrc?: string;
  meta?: React.ReactNode;
  href: string;
  className?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function CollectionCardRow({
  id,
  title,
  subtitle,
  badges = [],
  thumbSrc,
  meta,
  href,
  className,
}: Props) {
  return (
    <Link
      href={href}
      className={cx(
        "group block rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-300 hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start gap-4">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
          {thumbSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbSrc}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {badges.length > 0 && (
            <CopyBadges badges={badges} size={32} className="mb-1" />
          )}

          <div className="truncate text-sm font-semibold text-slate-900">
            {title}
          </div>

          {subtitle && (
            <div className="mt-0.5 truncate text-xs text-slate-600">
              {subtitle}
            </div>
          )}

          {meta && (
            <div className="mt-2 text-xs text-slate-500">
              {meta}
            </div>
          )}
        </div>

        <div className="self-center text-slate-400 group-hover:text-emerald-600">
          →
        </div>
      </div>
    </Link>
  );
}
