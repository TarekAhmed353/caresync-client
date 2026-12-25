"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CITIES, MAX_FEE, MIN_FEE } from "@/lib/constants";
import { sortOptions } from "@/lib/doctor-sort";
import type { Department } from "@/lib/types";

const FILTER_KEYS = ["department", "location", "minFee", "maxFee", "verified", "sort"];

export function DoctorFilters({
  departments,
  onApplied,
}: {
  departments: Department[];
  onApplied?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [minFee, setMinFee] = useState(searchParams.get("minFee") ?? "");
  const [maxFee, setMaxFee] = useState(searchParams.get("maxFee") ?? "");
  const [feeError, setFeeError] = useState("");

  function go(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value && value !== "all") params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    onApplied?.();
  }

  function applyFees(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = minFee ? Number(minFee) : null;
    const max = maxFee ? Number(maxFee) : null;
    if ((min !== null && min < 0) || (max !== null && max < 0)) {
      setFeeError("Fees cannot be negative.");
      return;
    }
    if (min !== null && max !== null && min > max) {
      setFeeError("Minimum fee must be lower than maximum fee.");
      return;
    }
    setFeeError("");
    go({ minFee: min !== null ? String(min) : null, maxFee: max !== null ? String(max) : null });
  }

  function reset() {
    setMinFee("");
    setMaxFee("");
    setFeeError("");
    go(Object.fromEntries(FILTER_KEYS.map((key) => [key, null])));
  }

  const hasFilters = FILTER_KEYS.some((key) => searchParams.has(key));

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="filter-department">Department</Label>
        <Select
          value={searchParams.get("department") ?? "all"}
          onValueChange={(value) => go({ department: value })}
        >
          <SelectTrigger id="filter-department" className="h-11 w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All departments</SelectItem>
            {departments.map((department) => (
              <SelectItem key={department.slug} value={department.slug}>
                {department.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="filter-location">City</Label>
        <Select
          value={searchParams.get("location") ?? "all"}
          onValueChange={(value) => go({ location: value })}
        >
          <SelectTrigger id="filter-location" className="h-11 w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All cities</SelectItem>
            {CITIES.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <form onSubmit={applyFees} className="space-y-2" noValidate>
        <p className="text-sm font-medium">Fee range (BDT)</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="filter-min" className="text-xs text-muted-foreground">
              Min
            </Label>
            <Input
              id="filter-min"
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_FEE}
              placeholder={String(MIN_FEE)}
              value={minFee}
              onChange={(event) => setMinFee(event.target.value)}
              className="h-11 bg-card"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="filter-max" className="text-xs text-muted-foreground">
              Max
            </Label>
            <Input
              id="filter-max"
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_FEE}
              placeholder="5000"
              value={maxFee}
              onChange={(event) => setMaxFee(event.target.value)}
              className="h-11 bg-card"
            />
          </div>
        </div>
        {feeError && <p className="text-sm font-medium text-destructive">{feeError}</p>}
        <Button type="submit" variant="secondary" className="h-10 w-full font-bold">
          Apply fee range
        </Button>
      </form>

      <div className="space-y-2">
        <Label htmlFor="filter-sort">Sort by</Label>
        <Select value={searchParams.get("sort") ?? "rating"} onValueChange={(value) => go({ sort: value === "rating" ? null : value })}>
          <SelectTrigger id="filter-sort" className="h-11 w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <Label htmlFor="filter-verified" className="cursor-pointer">
          Verified doctors only
        </Label>
        <Switch
          id="filter-verified"
          checked={searchParams.get("verified") === "true"}
          onCheckedChange={(checked) => go({ verified: checked ? "true" : null })}
        />
      </div>

      {hasFilters && (
        <Button type="button" variant="ghost" onClick={reset} className="h-10 w-full font-bold">
          <RotateCcwIcon />
          Clear all filters
        </Button>
      )}
    </div>
  );
}
