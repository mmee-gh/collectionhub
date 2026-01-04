// app/ui/dashboard/BreakdownCard.tsx
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/primitives/Card";

type Stat = {
  label: string;
  value: React.ReactNode;
  subtext?: string;
};

type Props = {
  title: string;
  stats: Stat[];
  className?: string;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function BreakdownCard({ title, stats, className }: Props) {
  return (
    <Card className={cx("h-full", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {stats.map((s, i) => (
            <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs font-medium text-slate-600">
                {s.label}
              </div>
              <div className="mt-1 text-xl font-semibold text-slate-900">
                {s.value}
              </div>
              {s.subtext && (
                <div className="mt-0.5 text-xs text-slate-500">
                  {s.subtext}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
