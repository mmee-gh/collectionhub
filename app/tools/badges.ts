export type CopyBadge =
  | "pop1"
  | "oneofone"
  | "rc"
  | "auto"
  | "patch";

export const BADGE_META: Record<CopyBadge, { label: string; icon: string }> = {
  pop1: {
    label: "Population 1",
    icon: "/icons/Pop1Icon.png",
  },
  oneofone: {
    label: "1 of 1",
    icon: "/icons/oneofone.png",
  },
  rc: {
    label: "Rookie Card",
    icon: "/icons/rc.png",
  },
  auto: {
    label: "Autograph",
    icon: "/icons/autoicon.png",
  },
  patch: {
    label: "Patch / Relic",
    icon: "/icons/patchrelicicon.png",
  },
};
