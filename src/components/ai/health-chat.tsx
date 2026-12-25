"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BotIcon, Loader2Icon, PhoneCallIcon, RotateCcwIcon, SendIcon, SirenIcon } from "lucide-react";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { RatingLabel } from "@/components/doctors/doctor-card";
import { VerifiedBadge } from "@/components/doctors/doctor-badges";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { doctorName, formatTaka } from "@/lib/format";
import type { Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";

type Urgency = "emergency" | "urgent" | "routine" | "info";

type ChatReply = {
  reply: string;
  urgency: Urgency;
  department: { slug: string; name: string } | null;
  doctors: Doctor[];
  emergencyNotice: string | null;
};

type Message = { id: number; role: "user" | "assistant"; text: string; failed?: boolean; result?: ChatReply };

const MAX = 1000;
const suggestions = [
  "I get a strong headache on one side a few times a month",
  "My 4 year old has had fever and cough for three days",
  "My knee hurts when I climb stairs",
  "Which doctor should I see for itchy skin?",
];

const urgencyStyles: Record<Urgency, { label: string; className: string }> = {
  emergency: { label: "Emergency", className: "bg-destructive text-destructive-foreground" },
  urgent: { label: "See a doctor soon", className: "bg-warning text-warning-foreground" },
  routine: { label: "Normal appointment", className: "bg-success text-success-foreground" },
  info: { label: "General information", className: "bg-secondary text-secondary-foreground" },
};

function ReplyDetails({ result }: { result: ChatReply }) {
  const urgency = urgencyStyles[result.urgency];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", urgency.className)}>{urgency.label}</span>
        {result.department && (
          <Link
            href={`/doctors?department=${result.department.slug}`}
            className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-primary hover:underline"
          >
            Suggested department: {result.department.name}
          </Link>
        )}
      </div>
      {result.doctors.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-bold">Specialists on CareSync</p>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {result.doctors.map((doctor) => (
              <li key={doctor.id} className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4">
                <div className="flex gap-3">
                  <DoctorPhoto name={doctor.name} photo={doctor.photo} className="size-12 text-sm" />
                  <div className="min-w-0">
                    <p className="font-extrabold">{doctorName(doctor.name)}</p>
                    <p className="text-xs text-muted-foreground">
                      {doctor.departmentName}, {doctor.city}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {doctor.isVerified && <VerifiedBadge />}
                  <RatingLabel rating={doctor.averageRating} count={doctor.reviewCount} />
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <span className="font-extrabold">{formatTaka(doctor.baseFee)}</span>
                  <Button asChild size="sm" className="font-bold">
                    <Link href={`/doctors/${doctor.id}`}>See times</Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function HealthChat({ name }: { name: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const notice = messages.findLast((message) => message.result?.emergencyNotice)?.result?.emergencyNotice;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(value: string) {
    const message = value.trim();
    if (message.length < 2 || busy) return;
    const history = messages.filter((item) => !item.failed).map(({ role, text: content }) => ({ role, text: content }));
    const userId = nextId.current++;
    setMessages((current) => [...current, { id: userId, role: "user", text: message }]);
    setText("");
    setBusy(true);

    try {
      const result = await apiFetch<ChatReply>("/api/ai/chat", {
        method: "POST",
        json: { message, history: history.slice(-8) },
      });
      setMessages((current) => [...current, { id: nextId.current++, role: "assistant", text: result.reply, result }]);
    } catch (error) {
      const reason = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      setMessages((current) => [
        ...current.map((item) => (item.id === userId ? { ...item, failed: true } : item)),
        {
          id: nextId.current++,
          role: "assistant",
          text: `${reason} If this is an emergency, call 999 now.`,
          failed: true,
        },
      ]);
      setText(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {notice && (
        <div role="alert" className="flex flex-col gap-3 bg-destructive p-4 text-destructive-foreground sm:flex-row sm:items-center">
          <SirenIcon className="size-6 shrink-0" aria-hidden />
          <p className="flex-1 text-sm font-bold">{notice}</p>
          <Button asChild variant="outline" className="bg-card font-bold text-foreground">
            <a href="tel:999">
              <PhoneCallIcon />
              Call 999
            </a>
          </Button>
        </div>
      )}
      <div ref={listRef} className="h-[28rem] space-y-5 overflow-y-auto p-4 sm:p-6" role="log" aria-live="polite" aria-label="Chat">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col items-center justify-center gap-4 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <BotIcon className="size-7" />
            </span>
            <div>
              <p className="text-lg font-extrabold">Hello {name}, how are you feeling?</p>
              <p className="text-sm text-muted-foreground">
                Tell me what is wrong, since when, and how strong it is. You can write in Bangla or English.
              </p>
            </div>
            <div className="flex max-w-2xl flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-2xl border border-border bg-background px-3 py-2 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("space-y-3", message.role === "user" ? "max-w-[85%]" : "w-full")}>
              <p
                className={cn(
                  "w-fit max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-line",
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                {message.text}
              </p>
              {message.result && <ReplyDetails result={message.result} />}
            </div>
          </div>
        ))}
        {busy && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2Icon className="size-4 animate-spin" />
            Reading your message
          </p>
        )}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
        className="space-y-2 border-t border-border p-4"
      >
        <div className="flex items-end gap-2">
          <Textarea
            aria-label="Your message"
            rows={2}
            maxLength={MAX}
            placeholder="Describe your symptoms"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send(text);
              }
            }}
            className="max-h-40 min-h-12 flex-1"
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={busy || text.trim().length < 2} className="size-12">
            <SendIcon />
          </Button>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {text.length}/{MAX}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setMessages([])}
              className="inline-flex items-center gap-1 font-bold hover:text-primary"
            >
              <RotateCcwIcon className="size-3.5" />
              Start again
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
