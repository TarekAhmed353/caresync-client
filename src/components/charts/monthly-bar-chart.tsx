"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatTaka } from "@/lib/format";
import type { MonthlyPoint } from "@/lib/types";

const compact = new Intl.NumberFormat("en", { notation: "compact" });

export function MonthlyBarChart({ data, metric }: { data: MonthlyPoint[]; metric: "revenue" | "appointments" }) {
  const isMoney = metric === "revenue";
  const title = isMoney ? "Revenue by month" : "Appointments by month";
  const show = (value: number) => (isMoney ? formatTaka(value) : String(value));

  return (
    <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
      <figcaption className="mb-4">
        <h2 className="text-lg">{title}</h2>
        <p className="text-sm text-muted-foreground">
          {isMoney ? "Paid bookings by payment date, last 6 months" : "Paid bookings by visit date, last 6 months"}
        </p>
      </figcaption>
      <div className="h-60" aria-hidden>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 240 }}>
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
            <YAxis
              width={40}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tickFormatter={(value: number) => compact.format(value)}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as MonthlyPoint | undefined;
                if (!active || !point) return null;
                return (
                  <div className="rounded-xl border border-border bg-popover px-3 py-2 text-sm shadow-md">
                    <p className="text-muted-foreground">{point.label}</p>
                    <p className="font-extrabold">{show(point[metric])}</p>
                  </div>
                );
              }}
            />
            <Bar dataKey={metric} fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-primary">Show numbers</summary>
        <table className="mt-2 w-full">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="py-1 font-semibold">Month</th>
              <th className="py-1 text-right font-semibold">{isMoney ? "Revenue" : "Appointments"}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.month} className="border-t border-border">
                <td className="py-1">{point.label}</td>
                <td className="py-1 text-right font-bold">{show(point[metric])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
