"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon, SaveIcon } from "lucide-react";
import { toast } from "sonner";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import type { Profile } from "@/lib/types";

type Errors = Partial<Record<"name" | "phone" | "bio" | "image" | "medicalHistory", string>>;

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const isPatient = profile.role === "patient";
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [values, setValues] = useState({
    name: profile.name,
    phone: profile.phone,
    bio: profile.bio,
    image: profile.image,
    medicalHistory: profile.medicalHistory ?? "",
  });

  function update(key: keyof typeof values, value: string | null) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (values.name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (values.phone.trim() && !/^\+?[0-9][0-9\s-]{5,18}$/.test(values.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const { medicalHistory, ...rest } = values;
      const result = await apiFetch<{ message: string }>("/api/me", {
        method: "PATCH",
        json: isPatient ? { ...rest, medicalHistory } : rest,
      });
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors as Errors);
      toast.error(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-lg">Personal information</h2>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.image} className="sm:col-span-2">
            <FieldLabel htmlFor="avatar">Profile photo</FieldLabel>
            <ImageUploadField
              id="avatar"
              purpose="profile"
              label="Photo"
              value={values.image}
              onChange={(url) => update("image", url)}
              invalid={!!errors.image}
            />
            <FieldDescription>Press Save changes after the upload finishes.</FieldDescription>
            <FieldError>{errors.image}</FieldError>
          </Field>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              id="name"
              autoComplete="name"
              maxLength={80}
              className="h-11"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              aria-invalid={!!errors.name}
            />
            <FieldError>{errors.name}</FieldError>
          </Field>
          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="phone">Phone number</FieldLabel>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              maxLength={20}
              placeholder="+880 1711 000000"
              className="h-11"
              value={values.phone}
              onChange={(event) => update("phone", event.target.value)}
              aria-invalid={!!errors.phone}
            />
            <FieldError>{errors.phone}</FieldError>
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" className="h-11" value={profile.email} readOnly disabled />
            <FieldDescription>You sign in with this email, so it cannot be changed here.</FieldDescription>
          </Field>
          <Field data-invalid={!!errors.bio} className="sm:col-span-2">
            <FieldLabel htmlFor="bio">Bio</FieldLabel>
            <Textarea
              id="bio"
              maxLength={500}
              placeholder="A few words about you."
              className="min-h-28"
              value={values.bio}
              onChange={(event) => update("bio", event.target.value)}
              aria-invalid={!!errors.bio}
            />
            <FieldDescription>{values.bio.length} of 500 characters</FieldDescription>
            <FieldError>{errors.bio}</FieldError>
          </Field>
        </FieldGroup>
      </section>

      {isPatient && (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <h2 className="mb-1 text-lg">Medical history</h2>
          <p className="mb-5 text-sm text-muted-foreground">Only doctors you book with can read this.</p>
          <Field data-invalid={!!errors.medicalHistory}>
            <FieldLabel htmlFor="medicalHistory">Conditions, allergies and regular medicines</FieldLabel>
            <Textarea
              id="medicalHistory"
              maxLength={2000}
              placeholder="For example, asthma since childhood, allergic to penicillin."
              className="min-h-32"
              value={values.medicalHistory}
              onChange={(event) => update("medicalHistory", event.target.value)}
              aria-invalid={!!errors.medicalHistory}
            />
            <FieldError>{errors.medicalHistory}</FieldError>
          </Field>
        </section>
      )}

      <div className="flex justify-end">
        <Button type="submit" className="h-11 px-6 font-bold" disabled={saving}>
          {saving ? <Loader2Icon className="animate-spin" /> : <SaveIcon />}
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
