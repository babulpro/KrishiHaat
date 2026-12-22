"use client";

import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { uploadBatchImage, validateBatchImage } from "@/lib/cloudinary";
import { isCloudinaryConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";

interface BatchImageUploadProps {
  id?: string;
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  /** Clears a selected image. Disabled when the backend cannot clear an existing image. */
  allowRemove?: boolean;
  helperText?: string;
}

export function BatchImageUpload({
  id = "batch-image",
  value,
  onChange,
  onUploadingChange,
  allowRemove = true,
  helperText = "JPG, PNG, WEBP or AVIF, up to 5 MB. Uploaded directly to Cloudinary.",
}: BatchImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const configured = isCloudinaryConfigured();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    const validationError = validateBatchImage(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(0);
    onUploadingChange?.(true);
    try {
      const url = await uploadBatchImage(file, setProgress);
      onChange(url);
      toast.success("Image uploaded.");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Could not upload image.";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
      setProgress(0);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const openPicker = () => inputRef.current?.click();

  const removeImage = () => {
    setError(null);
    onChange("");
  };

  const hasImage = Boolean(value);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Batch image</Label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        disabled={!configured || uploading}
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />

      {!configured ? (
        <p className="rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-xs text-amber-800">
          Image upload is not configured. Set{" "}
          <code className="font-semibold">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>{" "}
          and{" "}
          <code className="font-semibold">
            NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
          </code>{" "}
          to enable image uploads. You can still save the batch without an image.
        </p>
      ) : hasImage ? (
        <div className="space-y-3">
          <div className="relative h-48 overflow-hidden rounded-xl border border-border bg-background">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Selected batch image preview"
              className="h-full w-full object-cover"
            />
            {uploading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 text-white">
                <p className="text-xs font-semibold">
                  Uploading… {progress}%
                </p>
                <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/30">
                  <div
                    className="h-full rounded-full bg-white transition-[width]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={uploading}
              disabled={uploading}
              onClick={openPicker}
            >
              <Upload className="h-4 w-4" />
              Replace image
            </Button>
            {allowRemove ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={uploading}
                onClick={removeImage}
              >
                <X className="h-4 w-4" />
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault();
            if (configured && !uploading) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!configured || uploading) return;
            void handleFile(event.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition",
            dragging
              ? "border-forest bg-forest/5"
              : "border-border bg-background hover:border-forest/40",
            (!configured || uploading) && "cursor-not-allowed opacity-70",
          )}
        >
          {uploading ? (
            <>
              <Upload className="h-6 w-6 animate-pulse text-forest" />
              <p className="text-sm font-semibold text-foreground">
                Uploading… {progress}%
              </p>
              <div className="h-1.5 w-40 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-forest transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <ImagePlus className="h-6 w-6 text-forest" />
              <p className="text-sm font-semibold text-foreground">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-muted">
                A clear photo of the harvest helps buyers trust the batch.
              </p>
            </>
          )}
        </label>
      )}

      <FormError message={error ?? undefined} />
      {configured ? <HelperText>{helperText}</HelperText> : null}
    </div>
  );
}
