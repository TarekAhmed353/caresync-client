"use client";

import { useRef, useState } from "react";
import { ImageIcon, Loader2Icon, UploadIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { allowedImageTypes, getImageError } from "@/lib/image-rules";
import { type UploadPurpose, uploadImage } from "@/lib/upload-image";
import { cn } from "@/lib/utils";

type ImageUploadFieldProps = {
  id: string;
  value: string | null;
  onChange: (url: string) => void;
  purpose: UploadPurpose;
  label: string;
  shape?: "square" | "wide";
  invalid?: boolean;
};

export function ImageUploadField({
  id,
  value,
  onChange,
  purpose,
  label,
  shape = "square",
  invalid,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const error = getImageError(file);
    if (error) {
      toast.error(error);
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file, purpose);
      onChange(url);
      toast.success(`${label} uploaded.`);
    } catch (uploadError) {
      toast.error(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-muted text-muted-foreground",
          shape === "square" ? "size-24" : "h-24 w-36",
          invalid ? "border-destructive" : "border-border",
        )}
      >
        {value ? (
          <img src={value} alt={label} className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-7" />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-describedby={`${id}-hint`}
        >
          {uploading ? <Loader2Icon className="animate-spin" /> : <UploadIcon />}
          {uploading ? "Uploading..." : value ? `Change ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
        </Button>
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          JPG, PNG or WebP. Max 2 MB.
        </p>
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={allowedImageTypes.join(",")}
        className="sr-only"
        onChange={handleFile}
      />
    </div>
  );
}
