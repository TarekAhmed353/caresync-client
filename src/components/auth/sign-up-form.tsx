"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CameraIcon,
  CircleCheckIcon,
  CircleIcon,
  Loader2Icon,
  UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/auth/password-input";
import { RolePicker } from "@/components/auth/role-picker";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { allowedImageTypes, getImageError } from "@/lib/image-rules";
import { getImageUrlError } from "@/lib/image-url";
import { getPasswordError, passwordRules } from "@/lib/password-rules";
import type { SignUpRole } from "@/lib/roles";
import { withRedirect } from "@/lib/safe-redirect";
import { uploadImage } from "@/lib/upload-image";
import { cn } from "@/lib/utils";
import { isValidEmail } from "@/lib/validators";

type FormValues = {
  name: string;
  email: string;
  password: string;
  role: SignUpRole | "";
  imageUrl: string;
};

type FormErrors = Partial<Record<keyof FormValues | "photo", string>>;

function validate(values: FormValues) {
  const errors: FormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  }

  if (!isValidEmail(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  const passwordError = getPasswordError(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (!values.role) {
    errors.role = "Please choose how you want to use CareSync.";
  }

  const imageUrl = values.imageUrl.trim();
  if (imageUrl) {
    const imageError = getImageUrlError(imageUrl);
    if (imageError) errors.imageUrl = imageError;
  }

  return errors;
}

const inputClass = "h-11 px-3.5";

type SignUpFormProps = {
  defaultRole: SignUpRole | "";
  redirectTo: string;
};

export function SignUpForm({ defaultRole, redirectTo }: SignUpFormProps) {
  const router = useRouter();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "creating" | "uploading">(
    "idle",
  );
  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    password: "",
    role: defaultRole,
    imageUrl: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const isSubmitting = status !== "idle";
  const typedUrl = values.imageUrl.trim();
  const previewSrc =
    photoPreview ?? (typedUrl && !getImageUrlError(typedUrl) ? typedUrl : null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function updateField<K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const imageError = getImageError(file);

    if (imageError) {
      setErrors((current) => ({ ...current, photo: imageError }));
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    updateField("imageUrl", "");
    setErrors((current) => ({ ...current, photo: undefined }));
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoPreview(null);
    setErrors((current) => ({ ...current, photo: undefined }));
  }

  function finishSignUp() {
    router.push(redirectTo);
    router.refresh();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setStatus("creating");

    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
      image: photo ? undefined : typedUrl || undefined,
    });

    if (error) {
      setStatus("idle");
      toast.error(error.message || "Could not create your account. Please try again.");
      return;
    }

    if (photo) {
      setStatus("uploading");

      try {
        const image = await uploadImage(photo, "profile");
        const { error: updateError } = await authClient.updateUser({ image });

        if (updateError) {
          throw new Error(updateError.message);
        }
      } catch {
        toast.warning(
          "Account created, but the photo did not upload. You can add it later in Profile settings.",
        );
        finishSignUp();
        return;
      }
    }

    toast.success("Account created. Welcome to CareSync.");
    finishSignUp();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input
            id="name"
            autoComplete="name"
            placeholder="For example, Nusrat Jahan"
            className={inputClass}
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={!!errors.name}
          />
          <FieldError>{errors.name}</FieldError>
        </Field>

        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass}
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={!!errors.email}
          />
          <FieldError>{errors.email}</FieldError>
        </Field>

        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Create a password"
            className={inputClass}
            value={values.password}
            onChange={(event) => updateField("password", event.target.value)}
            aria-invalid={!!errors.password}
            aria-describedby="password-rules"
          />
          <ul id="password-rules" className="grid gap-1.5 sm:grid-cols-3">
            {passwordRules.map((rule) => {
              const passed = rule.test(values.password);
              const Icon = passed ? CircleCheckIcon : CircleIcon;
              return (
                <li
                  key={rule.label}
                  className={cn(
                    "flex items-center gap-1.5 text-xs",
                    passed ? "font-semibold text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5 shrink-0" />
                  {rule.label}
                </li>
              );
            })}
          </ul>
          <FieldError>{errors.password}</FieldError>
        </Field>

        <Field data-invalid={!!errors.imageUrl || !!errors.photo}>
          <FieldLabel htmlFor="imageUrl">
            Profile image URL
            <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <div className="flex items-center gap-4">
            <Avatar className="size-14 shrink-0">
              {previewSrc && (
                <AvatarImage src={previewSrc} alt="Profile photo preview" />
              )}
              <AvatarFallback className="bg-secondary text-primary">
                <UserIcon className="size-6" />
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {photo ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-semibold">
                    {photo.name}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    onClick={removePhoto}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Input
                  id="imageUrl"
                  type="url"
                  inputMode="url"
                  placeholder="https://i.ibb.co/your-photo.jpg"
                  className={inputClass}
                  value={values.imageUrl}
                  onChange={(event) => updateField("imageUrl", event.target.value)}
                  aria-invalid={!!errors.imageUrl}
                />
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => photoInputRef.current?.click()}
                >
                  <CameraIcon />
                  {photo ? "Change photo" : "Or upload a photo"}
                </Button>
                <FieldDescription className="text-xs">
                  JPG, PNG or WebP. Max 2 MB.
                </FieldDescription>
              </div>
            </div>
          </div>
          <input
            ref={photoInputRef}
            type="file"
            accept={allowedImageTypes.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={handlePhotoChange}
          />
          <FieldError>{errors.imageUrl ?? errors.photo}</FieldError>
        </Field>

        <RolePicker
          value={values.role}
          onChange={(role) => updateField("role", role)}
          error={errors.role}
        />

        <Button
          type="submit"
          className="h-11 w-full text-base font-bold"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2Icon className="animate-spin" />}
          {status === "creating" && "Creating account..."}
          {status === "uploading" && "Uploading photo..."}
          {status === "idle" && "Create account"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={withRedirect("/login", redirectTo)}
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
