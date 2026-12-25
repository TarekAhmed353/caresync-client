import type { Metadata } from "next";
import { LifeBuoyIcon, MailIcon } from "lucide-react";
import { TicketStatusButton } from "@/components/admin/ticket-status-button";
import { FilterTabs, withParams } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { EmptyState } from "@/components/shared/empty-state";
import { requireRole } from "@/lib/dashboard-auth";
import { formatDhakaDateTime } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Paginated, Ticket } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Support tickets" };

const base = "/dashboard/admin/tickets";
type Response = Paginated<Ticket> & { counts: { open: number; resolved: number } };

export default async function AdminTicketsPage({ searchParams }: PageProps<"/dashboard/admin/tickets">) {
  await requireRole("admin");
  const params = await searchParams;
  const current = new URLSearchParams();
  if (params.status === "open" || params.status === "resolved") current.set("status", params.status);
  const status = current.get("status");
  const query = new URLSearchParams(current);
  if (typeof params.page === "string") query.set("page", params.page);
  const data = await serverApiFetch<Response>(`/api/admin/tickets?${query}`);

  const tabs = [
    { label: "All", value: null, count: data.counts.open + data.counts.resolved },
    { label: "Open", value: "open", count: data.counts.open },
    { label: "Resolved", value: "resolved", count: data.counts.resolved },
  ];

  return (
    <>
      <PageHeader title="Support tickets" description="Messages sent from the contact page." />
      <div className="mb-6">
        <FilterTabs
          label="Filter by ticket status"
          tabs={tabs.map((tab) => ({
            label: tab.label,
            href: withParams(base, current, { status: tab.value }),
            active: tab.value === status,
            count: tab.count,
          }))}
        />
      </div>
      {data.items.length === 0 ? (
        <EmptyState icon={LifeBuoyIcon} title="No tickets here" description="New messages from the contact page will appear here." />
      ) : (
        <ul className="space-y-4">
          {data.items.map((ticket) => (
            <li key={ticket.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg break-words">{ticket.subject}</h2>
                  <p className="text-sm text-muted-foreground">
                    {ticket.name}, {formatDhakaDateTime(ticket.createdAt)}, ticket {ticket.ticketNumber}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold",
                    ticket.status === "open" ? "bg-warning text-warning-foreground" : "bg-success text-success-foreground",
                  )}
                >
                  {ticket.status === "open" ? "Open" : "Resolved"}
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed break-words whitespace-pre-line">{ticket.message}</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Re: ${ticket.subject}`)}`}
                  className="inline-flex min-w-0 items-center gap-2 text-sm font-bold break-all text-primary hover:underline"
                >
                  <MailIcon className="size-4 shrink-0" />
                  {ticket.email}
                </a>
                <TicketStatusButton ticket={ticket} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(next) => withParams(base, current, { page: String(next) })}
      />
    </>
  );
}
