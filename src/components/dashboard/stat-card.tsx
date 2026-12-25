import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
};

export function StatCard({ label, value, icon: Icon, hint }: StatCardProps) {
  return (
    <div className="flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
        <p className="truncate text-2xl font-extrabold">{value}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
