// app/ui/primitives/Button.tsx
import React from "react";
import Link from "next/link";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type CommonProps = {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  disabled?: boolean;
};

type ButtonProps = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type LinkProps = CommonProps & {
  href: string;
};

type Props = ButtonProps | LinkProps;

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500",
  secondary:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 focus:ring-slate-400",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-400",
  danger:
    "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 focus:ring-rose-400",
};

const SIZE_STYLES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-3 text-base",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  disabled,
  ...rest
}: Props) {
  const base = cx(
    "inline-flex items-center justify-center rounded-md font-semibold shadow-sm",
    "focus:outline-none focus:ring-2 focus:ring-offset-1",
    VARIANT_STYLES[variant],
    SIZE_STYLES[size],
    disabled && "opacity-50 pointer-events-none",
    className
  );

  if ("href" in rest && rest.href) {
    return (
      <Link href={rest.href} className={base}>
        {children}
      </Link>
    );
  }

  return (
    <button
      {...rest}
      disabled={disabled}
      className={base}
      type={(rest as ButtonProps).type ?? "button"}
    >
      {children}
    </button>
  );
}
