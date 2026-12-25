"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon, StarIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { doctorName } from "@/lib/format";
import type { Appointment } from "@/lib/types";

const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewDialog({ appointment }: { appointment: Appointment }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!rating) next.rating = "Choose a rating from 1 to 5 stars.";
    if (comment.trim().length < 10) next.comment = "Write a comment of at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const { message } = await apiFetch<{ message: string }>("/api/reviews", {
        method: "POST",
        json: { appointmentId: appointment.id, rating, comment },
      });
      toast.success(message);
      setOpen(false);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors);
      toast.error(error instanceof Error ? error.message : "Could not save your review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <DialogTrigger asChild>
        <Button size="sm" className="font-bold">
          <StarIcon />
          Write a review
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>Review {doctorName(appointment.doctorName)}</DialogTitle>
            <DialogDescription>Your name, rating and comment will be public on the doctor&apos;s page.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  onClick={() => setRating(value)}
                  className="rounded-lg p-1 transition-transform hover:scale-110"
                >
                  <StarIcon
                    className={value <= rating ? "size-8 fill-sunshine text-sunshine" : "size-8 text-muted-foreground"}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold">{words[rating]}</span>
            </div>
            {errors.rating && <p className="text-sm text-destructive">{errors.rating}</p>}
          </div>
          <Field data-invalid={!!errors.comment}>
            <FieldLabel htmlFor={`review-${appointment.id}`}>Your comment</FieldLabel>
            <Textarea
              id={`review-${appointment.id}`}
              rows={4}
              maxLength={500}
              placeholder="How was the consultation?"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              aria-invalid={!!errors.comment}
            />
            <FieldDescription>Do not share private health details. {comment.length}/500</FieldDescription>
            <FieldError>{errors.comment}</FieldError>
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>
              Go back
            </Button>
            <Button type="submit" disabled={busy} className="font-bold">
              {busy && <Loader2Icon className="animate-spin" />}
              Publish review
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
