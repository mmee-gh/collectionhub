// app/tools/getCopyBadges.ts
import type { CardCopy } from "@prisma/client";
import type { CopyBadge } from "./badges";

export function getCopyBadges(c: CardCopy): CopyBadge[] {
  const badges: CopyBadge[] = [];

  if (c.isPop1) badges.push("pop1");
  if (c.isRookie) badges.push("rc");
  if (c.hasAutograph) badges.push("auto");
  if (c.hasMemorabilia) badges.push("patch");

  if (c.isNumbered && c.serialTotal === 1) {
    badges.push("oneofone");
  }

  return badges;
}
