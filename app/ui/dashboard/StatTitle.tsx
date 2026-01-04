// app/ui/dashboard/StatTitle.tsx
import React from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function StatTitle({ children, className }: Props) {
  return (
    <div
      className={cx(
        "text-xs font-semibold uppercase tracking-wide text-slate-600",
        className
      )}
    >
      {children}
    </div>
  );
}
