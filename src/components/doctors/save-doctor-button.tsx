"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { useSavedDoctors } from "@/components/doctors/saved-doctors-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SaveDoctorButtonProps = {
  doctorId: string;
  name: string;
  withLabel?: boolean;
  refreshOnChange?: boolean;
};

export function SaveDoctorButton({ doctorId, name, withLabel, refreshOnChange }: SaveDoctorButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const saved = useSavedDoctors();
  const [busy, setBusy] = useState(false);

  if (!saved || saved.role === "operator" || saved.role === "admin") return null;
  const isSaved = saved.isSaved(doctorId);

  async function handleClick() {
    if (!saved) return;
    if (saved.role !== "patient") {
      toast.info("Sign in as a patient to save doctors.", {
        action: {
          label: "Login",
          onClick: () => router.push(`/login?redirect=${encodeURIComponent(pathname)}`),
        },
      });
      return;
    }
    setBusy(true);
    const changed = await saved.toggle(doctorId);
    setBusy(false);
    if (changed && refreshOnChange) router.refresh();
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={withLabel ? "default" : "icon"}
      disabled={busy}
      onClick={handleClick}
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from saved doctors` : `Save ${name}`}
      className={cn("bg-card font-bold", withLabel ? "h-10 px-4" : "size-10")}
    >
      <HeartIcon className={cn("size-4.5", isSaved ? "fill-destructive text-destructive" : "text-muted-foreground")} />
      {withLabel && (isSaved ? "Saved" : "Save doctor")}
    </Button>
  );
}
