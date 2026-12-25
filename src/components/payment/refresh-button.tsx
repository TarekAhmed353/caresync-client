"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { Loader2Icon, RotateCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RefreshButton({ auto = false }: { auto?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => startTransition(() => router.refresh()), 4000);
    return () => clearTimeout(timer);
  }, [auto, router]);

  return (
    <Button
      variant="outline"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
      className="h-11 font-bold"
    >
      {pending ? <Loader2Icon className="animate-spin" /> : <RotateCwIcon />}
      Check again
    </Button>
  );
}
