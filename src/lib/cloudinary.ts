import { env, isCloudinaryConfigured } from "@/lib/env";

export const MAX_BATCH_IMAGE_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export class CloudinaryUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CloudinaryUploadError";
  }
}

/** Returns a user-facing validation message, or null when the file is valid. */
export function validateBatchImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG, WEBP or AVIF image.";
  }
  if (file.size > MAX_BATCH_IMAGE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }
  return null;
}

function readCloudinaryError(responseText: string, status: number) {
  try {
    const parsed = JSON.parse(responseText) as {
      error?: { message?: string };
    };
    const message = parsed.error?.message?.trim();
    if (!message) return null;
    if (status === 400 && /preset/i.test(message)) {
      return "Cloudinary upload preset is invalid. Check NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.";
    }
    return message;
  } catch {
    return null;
  }
}

/**
 * Uploads an image directly to Cloudinary with an unsigned upload preset and
 * resolves with the public `secure_url` that is sent to the KrishiHaat API.
 */
export function uploadBatchImage(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return Promise.reject(
      new CloudinaryUploadError(
        "Image upload is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.",
      ),
    );
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    env.cloudinaryCloudName,
  )}/image/upload`;
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", env.cloudinaryUploadPreset);

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onerror = () => {
      reject(
        new CloudinaryUploadError(
          "Could not reach the image service. Check your connection and try again.",
        ),
      );
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as {
            secure_url?: string;
          };
          if (parsed.secure_url) {
            onProgress?.(100);
            resolve(parsed.secure_url);
            return;
          }
        } catch {
          // Fall through to the generic error below.
        }
      }

      reject(
        new CloudinaryUploadError(
          readCloudinaryError(xhr.responseText, xhr.status) ||
            "Could not upload image. Please try again.",
        ),
      );
    };

    xhr.send(form);
  });
}
