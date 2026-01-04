// app/ui/collection/CopyDetailCard.tsx
import Link from "next/link";
import React from "react";
import CopyBadges from "./CopyBadges";
import type { CopyBadge } from "@/app/tools/badges";

type Props = {
  title: string;
  badges?: CopyBadge[];
  subtitle?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function CopyDetailCard({
  title,
  badges = [],
  subtitle,
  meta,
  actions,
  children,
}: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {badges.length > 0 && <CopyBadges badges={badges} className="mb-2" size={44} />}

          <h3 className="truncate text-base font-semibold text-slate-900">{title}</h3>

          {subtitle && (
            <div className="mt-0.5 text-sm text-slate-600">{subtitle}</div>
          )}
        </div>

        {meta && <div className="text-xs text-slate-500">{meta}</div>}
      </div>

      {children && <div className="mt-4">{children}</div>}

      {actions && (
        <div className="mt-4 flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </section>
  );
}
