"use client";

import { useState } from "react";
import { CheckCircle2Icon, Loader2Icon, SendIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-error";
import { publicApiPost } from "@/lib/public-api";

type Values = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

function validate(values: Values) {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (values.subject.trim().length < 3) errors.subject = "Please add a subject.";
  if (values.message.trim().length < 10) errors.message = "Write at least 10 characters so we can help.";
  return errors;
}

export function ContactForm({ defaultName, defaultEmail }: { defaultName: string; defaultEmail: string }) {
  const [values, setValues] = useState<Values>({ name: defaultName, email: defaultEmail, subject: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);

  function update(key: keyof Values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSending(true);
    try {
      const result = await publicApiPost<{ ticketNumber: string; message: string }>("/api/tickets", values);
      setTicket(result.ticketNumber);
      setValues((current) => ({ ...current, subject: "", message: "" }));
      toast.success(result.message);
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors as Errors);
      toast.error(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  if (ticket) {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <CheckCircle2Icon className="size-12 text-primary" />
        <h2 className="text-2xl">We got your message</h2>
        <p className="text-muted-foreground">
          Your ticket number is <strong className="text-foreground">{ticket}</strong>. Keep it in case you call the
          hotline. Our support team will read your message.
        </p>
        <Button variant="outline" className="h-11 px-5 font-bold" onClick={() => setTicket(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="mb-6 text-2xl">Open a support ticket</h2>
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="contact-name">Name</FieldLabel>
          <Input
            id="contact-name"
            autoComplete="name"
            maxLength={80}
            className="h-11"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={!!errors.name}
          />
          <FieldError>{errors.name}</FieldError>
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="contact-email">Email</FieldLabel>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            className="h-11"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={!!errors.email}
          />
          <FieldError>{errors.email}</FieldError>
        </Field>
        <Field data-invalid={!!errors.subject} className="sm:col-span-2">
          <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
          <Input
            id="contact-subject"
            maxLength={120}
            placeholder="For example, a question about my payment"
            className="h-11"
            value={values.subject}
            onChange={(event) => update("subject", event.target.value)}
            aria-invalid={!!errors.subject}
          />
          <FieldError>{errors.subject}</FieldError>
        </Field>
        <Field data-invalid={!!errors.message} className="sm:col-span-2">
          <FieldLabel htmlFor="contact-message">Message</FieldLabel>
          <Textarea
            id="contact-message"
            rows={6}
            maxLength={2000}
            className="min-h-40"
            placeholder="Tell us what happened. Please do not share card numbers or passwords."
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            aria-invalid={!!errors.message}
          />
          <FieldError>{errors.message}</FieldError>
        </Field>
      </FieldGroup>
      <Button type="submit" className="mt-6 h-12 px-6 text-base font-bold" disabled={sending}>
        {sending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
        {sending ? "Sending..." : "Submit ticket"}
      </Button>
    </form>
  );
}
