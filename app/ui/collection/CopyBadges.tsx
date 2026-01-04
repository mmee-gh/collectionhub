// app/ui/collection/CopyBadges.tsx
import Image from "next/image";
import React from "react";
import type { CopyBadge } from "@/app/tools/badges";
import { BADGE_META } from "@/app/tools/badges";

type Props = {
  badges: CopyBadge[];
  size?: number; // px
  className?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function CopyBadges({ badges, size = 40, className }: Props) {
  if (!badges || badges.length === 0) return null;

  return (
    <div className={cx("flex flex-wrap items-center gap-2", className)}>
      {badges.map((b) => {
        const meta = BADGE_META[b];
        if (!meta) return null;

        return (
          <div
            key={b}
            title={meta.label}
            className="relative shrink-0"
            style={{ width: size, height: size }}
          >
            <Image
              src={meta.icon}
              alt={meta.label}
              fill
              sizes={`${size}px`}
              className="object-contain"
            />
          </div>
        );
      })}
    </div>
  );
}
