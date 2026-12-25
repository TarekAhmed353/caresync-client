"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

type SavedDoctors = {
  role: string | null;
  isSaved: (id: string) => boolean;
  toggle: (id: string) => Promise<boolean>;
};

const SavedDoctorsContext = createContext<SavedDoctors | null>(null);

export function SavedDoctorsProvider({ role, children }: { role: string | null; children: React.ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (role !== "patient") return;
    let active = true;
    apiFetch<{ ids: string[] }>("/api/saved-doctors/ids")
      .then((data) => active && setIds(new Set(data.ids)))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [role]);

  const toggle = useCallback(
    async (id: string) => {
      const wasSaved = ids.has(id);
      const apply = (saved: boolean) =>
        setIds((current) => {
          const next = new Set(current);
          if (saved) next.add(id);
          else next.delete(id);
          return next;
        });

      apply(!wasSaved);
      try {
        const result = await apiFetch<{ message: string }>(`/api/saved-doctors/${id}`, {
          method: wasSaved ? "DELETE" : "PUT",
        });
        toast.success(result.message);
        return true;
      } catch (error) {
        apply(wasSaved);
        toast.error(error instanceof Error ? error.message : "Could not update your saved doctors.");
        return false;
      }
    },
    [ids],
  );

  const value = useMemo(
    () => ({ role, isSaved: (id: string) => role === "patient" && ids.has(id), toggle }),
    [role, ids, toggle],
  );

  return <SavedDoctorsContext.Provider value={value}>{children}</SavedDoctorsContext.Provider>;
}

export function useSavedDoctors() {
  return useContext(SavedDoctorsContext);
}
