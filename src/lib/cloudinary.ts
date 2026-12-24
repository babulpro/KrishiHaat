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

function readCloudinaryError(status: number) {
  if (status === 400) {
    return "Could not upload this image. Please choose a different photo and try again.";
  }
  if (status === 401 || status === 403 || status >= 500) {
    return "Image uploads are temporarily unavailable. Please try again in a moment.";
  }
  return null;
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
        "Image uploads are temporarily unavailable. You can still save without an image.",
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
          readCloudinaryError(xhr.status) ||
            "Could not upload image. Please try again.",
        ),
      );
    };

    xhr.send(form);
  });
}
