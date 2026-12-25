"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon, PencilIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { DepartmentIcon } from "@/components/shared/department-icon";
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
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import type { Department } from "@/lib/types";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<"name" | "description" | "icon", string>>;

export function DepartmentDialog({ department, icons }: { department?: Department; icons: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [name, setName] = useState(department?.name ?? "");
  const [description, setDescription] = useState(department?.description ?? "");
  const [icon, setIcon] = useState(department?.icon ?? "");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 3) next.name = "Name must be at least 3 characters.";
    if (description.trim().length < 20) next.description = "Description must be at least 20 characters.";
    if (!icon) next.icon = "Please choose an icon.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await apiFetch(department ? `/api/admin/departments/${department.id}` : "/api/admin/departments", {
        method: department ? "PATCH" : "POST",
        json: { name, description, icon },
      });
      toast.success(department ? "Department updated." : "Department added.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors as Errors);
      toast.error(error instanceof Error ? error.message : "Could not save the department.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {department ? (
          <Button variant="outline" size="sm">
            <PencilIcon />
            Edit
          </Button>
        ) : (
          <Button className="font-bold">
            <PlusIcon />
            Add department
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{department ? `Edit ${department.name}` : "Add a department"}</DialogTitle>
            <DialogDescription>Departments appear in search filters, on the home page and in AI suggestions.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="department-name">Name</FieldLabel>
              <Input
                id="department-name"
                className="h-11"
                placeholder="For example, ENT"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={!!errors.name}
              />
              <FieldError>{errors.name}</FieldError>
            </Field>
            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="department-description">Description</FieldLabel>
              <Textarea
                id="department-description"
                rows={3}
                placeholder="Which problems this department treats."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                aria-invalid={!!errors.description}
              />
              <FieldError>{errors.description}</FieldError>
            </Field>
            <FieldSet data-invalid={!!errors.icon}>
              <FieldLegend variant="label">Icon</FieldLegend>
              <div className="flex flex-wrap gap-2">
                {icons.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-label={item}
                    aria-pressed={icon === item}
                    onClick={() => setIcon(item)}
                    className={cn(
                      "flex size-11 items-center justify-center rounded-2xl border transition-colors",
                      icon === item
                        ? "border-primary bg-secondary text-primary"
                        : "border-border text-muted-foreground hover:text-primary",
                    )}
                  >
                    <DepartmentIcon icon={item} className="size-5" />
                  </button>
                ))}
              </div>
              <FieldError>{errors.icon}</FieldError>
            </FieldSet>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Go back
            </Button>
            <Button type="submit" disabled={busy} className="font-bold">
              {busy && <Loader2Icon className="animate-spin" />}
              {department ? "Save changes" : "Add department"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DepartmentActiveSwitch({ department }: { department: Department }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const id = `active-${department.id}`;

  async function toggle(checked: boolean) {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/departments/${department.id}`, { method: "PATCH", json: { isActive: checked } });
      toast.success(checked ? `${department.name} is visible again.` : `${department.name} is hidden.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the department.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold">
      <Switch id={id} checked={department.isActive} disabled={busy} onCheckedChange={toggle} />
      {department.isActive ? "Visible" : "Hidden"}
    </label>
  );
}
