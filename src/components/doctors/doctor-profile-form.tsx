"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon, SendIcon } from "lucide-react";
import { toast } from "sonner";
import { ConditionsInput } from "@/components/doctors/conditions-input";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { CITIES, MAX_FEE, MIN_FEE } from "@/lib/constants";
import type { Department, OwnDoctor } from "@/lib/types";

type FormValues = {
  department: string;
  conditions: string[];
  qualifications: string;
  registrationNumber: string;
  experienceYears: string;
  clinic: string;
  city: string;
  baseFee: string;
  bio: string;
  photo: string | null;
  licenseImage: string | null;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

function validate(values: FormValues) {
  const errors: FormErrors = {};
  if (!values.department) errors.department = "Please choose a department.";
  if (values.conditions.length === 0) errors.conditions = "Add at least one condition you treat.";
  if (values.qualifications.trim().length < 2) errors.qualifications = "Please add your qualifications.";
  if (!/^[A-Za-z]{1,3}-?\d{4,8}$/.test(values.registrationNumber.trim())) {
    errors.registrationNumber = "Enter a BMDC registration number like A-12345.";
  }
  const years = Number(values.experienceYears);
  if (!Number.isInteger(years) || years < 0 || years > 60) {
    errors.experienceYears = "Enter whole years from 0 to 60.";
  }
  if (values.clinic.trim().length < 3) errors.clinic = "Please add your clinic or hospital.";
  if (!values.city) errors.city = "Please choose a city.";
  const fee = Number(values.baseFee);
  if (!Number.isInteger(fee) || fee < MIN_FEE || fee > MAX_FEE) {
    errors.baseFee = `Fee must be from ${MIN_FEE} to ${MAX_FEE} BDT.`;
  }
  if (values.bio.trim().length < 30) errors.bio = "Write at least 30 characters about your practice.";
  if (!values.licenseImage) errors.licenseImage = "Please upload your license image.";
  return errors;
}

type DoctorProfileFormProps = {
  doctor: OwnDoctor | null;
  departments: Department[];
  defaultPhoto: string | null;
};

export function DoctorProfileForm({ doctor, departments, defaultPhoto }: DoctorProfileFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [values, setValues] = useState<FormValues>({
    department: doctor?.department ?? "",
    conditions: doctor?.conditions ?? [],
    qualifications: doctor?.qualifications ?? "",
    registrationNumber: doctor?.registrationNumber ?? "",
    experienceYears: doctor ? String(doctor.experienceYears) : "",
    clinic: doctor?.clinic ?? "",
    city: doctor?.city ?? "",
    baseFee: doctor ? String(doctor.baseFee) : "",
    bio: doctor?.bio ?? "",
    photo: doctor?.photo ?? defaultPhoto,
    licenseImage: doctor?.licenseImage ?? null,
  });

  const locked = doctor?.status === "suspended";

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const result = await apiFetch<{ message: string }>("/api/doctors/me", {
        method: "PUT",
        json: {
          ...values,
          experienceYears: Number(values.experienceYears),
          baseFee: Number(values.baseFee),
        },
      });
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.errors) {
        setErrors(error.errors as FormErrors);
      }
      toast.error(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-lg">Specialty and experience</h2>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.department}>
            <FieldLabel htmlFor="department">Department</FieldLabel>
            <Select value={values.department} onValueChange={(value) => update("department", value)}>
              <SelectTrigger id="department" className="h-11 w-full" aria-invalid={!!errors.department}>
                <SelectValue placeholder="Choose a department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((department) => (
                  <SelectItem key={department.slug} value={department.slug}>
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError>{errors.department}</FieldError>
          </Field>

          <Field data-invalid={!!errors.experienceYears}>
            <FieldLabel htmlFor="experienceYears">Years of experience</FieldLabel>
            <Input
              id="experienceYears"
              type="number"
              inputMode="numeric"
              min={0}
              max={60}
              className="h-11"
              placeholder="For example, 12"
              value={values.experienceYears}
              onChange={(event) => update("experienceYears", event.target.value)}
              aria-invalid={!!errors.experienceYears}
            />
            <FieldError>{errors.experienceYears}</FieldError>
          </Field>

          <Field data-invalid={!!errors.conditions} className="sm:col-span-2">
            <FieldLabel htmlFor="conditions">Conditions treated</FieldLabel>
            <ConditionsInput
              id="conditions"
              value={values.conditions}
              onChange={(value) => update("conditions", value)}
              invalid={!!errors.conditions}
            />
            <FieldError>{errors.conditions}</FieldError>
          </Field>

          <Field data-invalid={!!errors.qualifications} className="sm:col-span-2">
            <FieldLabel htmlFor="qualifications">Qualifications</FieldLabel>
            <Input
              id="qualifications"
              className="h-11"
              placeholder="For example, MBBS (DMC), FCPS (Medicine), MD (Cardiology)"
              value={values.qualifications}
              onChange={(event) => update("qualifications", event.target.value)}
              aria-invalid={!!errors.qualifications}
            />
            <FieldError>{errors.qualifications}</FieldError>
          </Field>

          <Field data-invalid={!!errors.bio} className="sm:col-span-2">
            <FieldLabel htmlFor="bio">About your practice</FieldLabel>
            <Textarea
              id="bio"
              rows={5}
              placeholder="Tell patients about your experience, the problems you see most and how you run your consultations."
              value={values.bio}
              onChange={(event) => update("bio", event.target.value)}
              aria-invalid={!!errors.bio}
            />
            <FieldDescription>{values.bio.trim().length} of 1200 characters</FieldDescription>
            <FieldError>{errors.bio}</FieldError>
          </Field>
        </FieldGroup>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-lg">Clinic and fee</h2>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.clinic}>
            <FieldLabel htmlFor="clinic">Clinic or hospital</FieldLabel>
            <Input
              id="clinic"
              className="h-11"
              placeholder="For example, Green Life Medical Centre, Dhanmondi"
              value={values.clinic}
              onChange={(event) => update("clinic", event.target.value)}
              aria-invalid={!!errors.clinic}
            />
            <FieldError>{errors.clinic}</FieldError>
          </Field>

          <Field data-invalid={!!errors.city}>
            <FieldLabel htmlFor="city">City</FieldLabel>
            <Select value={values.city} onValueChange={(value) => update("city", value)}>
              <SelectTrigger id="city" className="h-11 w-full" aria-invalid={!!errors.city}>
                <SelectValue placeholder="Choose a city" />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError>{errors.city}</FieldError>
          </Field>

          <Field data-invalid={!!errors.baseFee}>
            <FieldLabel htmlFor="baseFee">Base consultation fee (BDT)</FieldLabel>
            <Input
              id="baseFee"
              type="number"
              inputMode="numeric"
              min={MIN_FEE}
              className="h-11"
              placeholder="For example, 1000"
              value={values.baseFee}
              onChange={(event) => update("baseFee", event.target.value)}
              aria-invalid={!!errors.baseFee}
            />
            <FieldDescription>Minimum {MIN_FEE} BDT. You can set a different fee for each slot.</FieldDescription>
            <FieldError>{errors.baseFee}</FieldError>
          </Field>

          <Field data-invalid={!!errors.registrationNumber}>
            <FieldLabel htmlFor="registrationNumber">BMDC registration number</FieldLabel>
            <Input
              id="registrationNumber"
              className="h-11 uppercase"
              placeholder="For example, A-45821"
              value={values.registrationNumber}
              onChange={(event) => update("registrationNumber", event.target.value)}
              aria-invalid={!!errors.registrationNumber}
            />
            <FieldError>{errors.registrationNumber}</FieldError>
          </Field>
        </FieldGroup>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-1 text-lg">Photo and license</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          Your license image is only seen by you and the CareSync admin team. It is never shown on public pages.
        </p>
        <FieldGroup className="grid gap-6 lg:grid-cols-2">
          <Field data-invalid={!!errors.photo}>
            <FieldLabel htmlFor="photo">Profile photo</FieldLabel>
            <ImageUploadField
              id="photo"
              purpose="doctor"
              label="Photo"
              value={values.photo}
              onChange={(url) => update("photo", url)}
              invalid={!!errors.photo}
            />
            <FieldError>{errors.photo}</FieldError>
          </Field>
          <Field data-invalid={!!errors.licenseImage}>
            <FieldLabel htmlFor="licenseImage">Medical license (BMDC certificate)</FieldLabel>
            <ImageUploadField
              id="licenseImage"
              purpose="license"
              label="License"
              shape="wide"
              value={values.licenseImage}
              onChange={(url) => update("licenseImage", url)}
              invalid={!!errors.licenseImage}
            />
            <FieldError>{errors.licenseImage}</FieldError>
          </Field>
        </FieldGroup>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg" className="h-11 px-6 font-bold" disabled={saving || locked}>
          {saving ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
          {saving
            ? "Saving..."
            : !doctor || doctor.status === "rejected"
              ? "Submit for review"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
