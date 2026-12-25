import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "info";

const toneStyles: Record<Tone, string> = {
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-destructive/12 text-destructive",
  info: "bg-secondary text-primary",
};

export function ResultCard({
  icon: Icon,
  tone,
  title,
  description,
  children,
  actions,
}: {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section className="flex flex-1 items-center justify-center bg-secondary/60 px-4 py-14">
      <div className="w-full max-w-lg space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="space-y-3 text-center">
          <span className={cn("mx-auto flex size-16 items-center justify-center rounded-full", toneStyles[tone])}>
            <Icon className="size-8" />
          </span>
          <h1 className="text-2xl sm:text-3xl">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        {children}
        {actions && <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">{actions}</div>}
      </div>
    </section>
  );
}

export function DetailList({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border rounded-2xl bg-muted px-4 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-4 py-2.5">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="text-right font-bold break-all">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
