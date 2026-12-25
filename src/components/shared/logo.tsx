import Link from "next/link";
import { HeartPulseIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  onClick?: () => void;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground",
        className,
      )}
    >
      <HeartPulseIcon className="size-5" />
      <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-sunshine ring-2 ring-background" />
    </span>
  );
}

export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="CareSync home"
      className={cn("flex shrink-0 items-center gap-2.5", className)}
    >
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight text-foreground">
        Care<span className="text-primary">Sync</span>
      </span>
    </Link>
  );
}
