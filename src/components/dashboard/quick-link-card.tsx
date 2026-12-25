import Link from "next/link";
import { ArrowRightIcon, type LucideIcon } from "lucide-react";

type QuickLinkCardProps = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export function QuickLinkCard({ href, title, description, icon: Icon }: QuickLinkCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/50"
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Icon className="size-5" />
      </span>
      <span className="font-extrabold">{title}</span>
      <span className="flex-1 text-sm text-muted-foreground">{description}</span>
      <span className="flex items-center gap-1 text-sm font-bold text-primary">
        Open
        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
