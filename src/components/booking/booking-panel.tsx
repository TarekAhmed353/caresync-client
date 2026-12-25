"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarXIcon, InfoIcon, LogInIcon, MonitorIcon, StethoscopeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingDialog } from "@/components/booking/booking-dialog";
import { formatDhakaDate, formatDhakaTime, formatTaka, toDhakaDateInput } from "@/lib/format";
import type { AvailableSlot, Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";

type Viewer = { role: string | null } | null;

export function BookingPanel({
  doctor,
  slots,
  viewer,
}: {
  doctor: Doctor;
  slots: AvailableSlot[];
  viewer: Viewer;
}) {
  const days = useMemo(() => {
    const groups = new Map<string, AvailableSlot[]>();
    for (const slot of slots) {
      const key = toDhakaDateInput(slot.start);
      groups.set(key, [...(groups.get(key) ?? []), slot]);
    }
    return [...groups.entries()];
  }, [slots]);

  const [day, setDay] = useState(days[0]?.[0] ?? "");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const daySlots = days.find(([key]) => key === day)?.[1] ?? days[0]?.[1] ?? [];
  const selected = slots.find((slot) => slot.id === selectedId) ?? null;

  if (slots.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-4 py-10 text-center">
        <CalendarXIcon className="size-8 text-muted-foreground" />
        <p className="font-bold">No open slots right now</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          This doctor has not opened new times yet. Please check again soon or look for another specialist.
        </p>
        <Button asChild variant="outline" className="mt-1 font-bold">
          <Link href={`/doctors?department=${doctor.department}`}>See other {doctor.departmentName} doctors</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-bold">1. Choose a day</p>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Available days">
          {days.map(([key, items]) => {
            const active = key === (days.some(([k]) => k === day) ? day : days[0][0]);
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setDay(key);
                  setSelectedId(null);
                }}
                className={cn(
                  "flex min-w-20 shrink-0 flex-col items-center rounded-2xl border px-3 py-2 transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary",
                )}
              >
                <span className="text-xs font-semibold opacity-80">
                  {formatDhakaDate(items[0].start, { weekday: "short", day: undefined, month: undefined, year: undefined })}
                </span>
                <span className="text-base font-extrabold">
                  {formatDhakaDate(items[0].start, { weekday: undefined, year: undefined })}
                </span>
                <span className="text-xs opacity-80">{items.length} open</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-bold">2. Pick a time</p>
        <div className="grid grid-cols-2 gap-2">
          {daySlots.map((slot) => {
            const active = slot.id === selectedId;
            const ModeIcon = slot.mode === "online" ? MonitorIcon : StethoscopeIcon;
            return (
              <button
                key={slot.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(slot.id)}
                className={cn(
                  "flex flex-col items-start gap-0.5 rounded-2xl border px-3 py-2.5 text-left transition-colors",
                  active ? "border-primary bg-secondary ring-2 ring-primary" : "border-border bg-card hover:border-primary",
                )}
              >
                <span className="font-extrabold">{formatDhakaTime(slot.start)}</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <ModeIcon className="size-3.5" aria-hidden />
                  {slot.mode === "online" ? "Online" : "In-person"}
                </span>
                <span className="text-xs font-bold">{formatTaka(slot.fee)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        {selected ? (
          <p className="text-sm">
            <span className="font-bold">{formatDhakaDate(selected.start)}</span> at{" "}
            <span className="font-bold">{formatDhakaTime(selected.start)}</span>,{" "}
            {selected.mode === "online" ? "online video call" : "at the clinic"}.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Select a time to continue.</p>
        )}

        {!viewer ? (
          <Button asChild className="h-11 w-full font-bold">
            <Link href={`/login?redirect=${encodeURIComponent(`/doctors/${doctor.id}`)}`}>
              <LogInIcon />
              Sign in to book
            </Link>
          </Button>
        ) : viewer.role !== "patient" ? (
          <p className="flex items-start gap-2 rounded-2xl bg-muted p-3 text-sm text-muted-foreground">
            <InfoIcon className="mt-0.5 size-4 shrink-0" />
            Only patient accounts can book appointments. You are signed in as a{" "}
            {viewer.role === "operator" ? "doctor" : viewer.role ?? "user without a role"}.
          </p>
        ) : (
          <BookingDialog doctor={doctor} slot={selected} onTaken={() => setSelectedId(null)} />
        )}
      </div>
    </div>
  );
}
