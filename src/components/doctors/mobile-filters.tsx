"use client";

import { useState } from "react";
import { SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DoctorFilters } from "@/components/doctors/doctor-filters";
import type { Department } from "@/lib/types";

export function MobileFilters({ departments, activeCount }: { departments: Department[]; activeCount: number }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-11 bg-card font-bold lg:hidden">
          <SlidersHorizontalIcon />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-full max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filter specialists</SheetTitle>
          <SheetDescription>Narrow the list by department, city and fee.</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <DoctorFilters departments={departments} onApplied={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
