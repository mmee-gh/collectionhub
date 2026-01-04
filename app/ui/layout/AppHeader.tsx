// app/ui/layout/AppHeader.tsx
import Link from "next/link";
import Image from "next/image";

type NavItem = {
  href: string;
  label: string;
};

type Props = {
  activeHref?: string;
  nav?: NavItem[];
  rightSlot?: React.ReactNode;
  className?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function AppHeader({
  activeHref,
  nav = [
    { href: "/", label: "Home" },
    { href: "/cards", label: "Cards" },
    { href: "/books", label: "Books" },
    { href: "/dashboard", label: "Dashboard" },
  ],
  rightSlot,
  className = "",
}: Props) {
  return (
    <header className={cx("w-full border-b border-slate-200 bg-white", className)}>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative h-50 w-50">
              <Image
                src="/icons/LogoMain.png"
                alt="CollectionHub"
                fill
                sizes="1000px"
                priority
                className="object-contain"
              />
            </div>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {nav.map((item) => {
              const isActive =
                activeHref === item.href ||
                (item.href !== "/" && typeof activeHref === "string" && activeHref.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    "rounded-md px-3 py-2 text-sm font-medium transition",
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">{rightSlot}</div>
      </div>
    </header>
  );
}
