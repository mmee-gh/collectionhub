// app/ui/primitives/Badge.tsx
import React from "react";

type Variant = "default" | "emerald" | "blue" | "amber" | "slate" | "danger";
type Size = "sm" | "md";

type Props = {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const VARIANT_STYLES: Record<Variant, string> = {
  default: "bg-slate-100 text-slate-700",
  emerald: "bg-emerald-100 text-emerald-700",
  blue: "bg-blue-100 text-blue-700",
  amber: "bg-amber-100 text-amber-700",
  slate: "bg-slate-200 text-slate-800",
  danger: "bg-rose-100 text-rose-700",
};

const SIZE_STYLES: Record<Size, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
};

export default function Badge({
  children,
  variant = "default",
  size = "sm",
  className,
}: Props) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full font-medium",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        className
      )}
    >
      {children}
    </span>
  );
}
