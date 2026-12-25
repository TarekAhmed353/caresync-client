"use client";

import { HeartPulseIcon, StethoscopeIcon } from "lucide-react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { SignUpRole } from "@/lib/roles";

const roleOptions = [
  {
    value: "patient",
    title: "Patient",
    description: "I want to find and book doctors.",
    icon: HeartPulseIcon,
  },
  {
    value: "operator",
    title: "Doctor",
    description: "I want to offer consultations.",
    icon: StethoscopeIcon,
  },
] as const;

type RolePickerProps = {
  value: SignUpRole | "";
  onChange: (role: SignUpRole) => void;
  error?: string;
};

export function RolePicker({ value, onChange, error }: RolePickerProps) {
  return (
    <FieldSet data-invalid={!!error}>
      <FieldLegend variant="label">I want to join as</FieldLegend>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as SignUpRole)}
        className="grid gap-3 sm:grid-cols-2"
        aria-invalid={!!error}
      >
        {roleOptions.map((option) => (
          <FieldLabel key={option.value} htmlFor={`role-${option.value}`}>
            <Field orientation="horizontal" className="p-3.5!">
              <FieldContent>
                <FieldTitle>
                  <option.icon className="size-4 text-primary" />
                  {option.title}
                </FieldTitle>
                <FieldDescription>{option.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={option.value} id={`role-${option.value}`} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      <FieldError>{error}</FieldError>
    </FieldSet>
  );
}
