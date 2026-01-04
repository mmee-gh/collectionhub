// app/tools/CopyBadges.tsx
import Image from "next/image";
import type { CopyBadge } from "./badges";
import { BADGE_META } from "./badges";

type Props = {
  badges: CopyBadge[];
  className?: string;
  size?: number; // pixels
};

export default function CopyBadges({ badges, className = "", size = 56 }: Props) {
  if (!badges?.length) return null;

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {badges.map((b) => {
        const meta = BADGE_META[b];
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
