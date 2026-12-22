const cleanUrl = (value: string | undefined, fallback: string) =>
  (value?.trim() || fallback).replace(/\/+$/, "");

export const env = {
  apiBaseUrl: cleanUrl(
    process.env.NEXT_PUBLIC_API_BASE_URL,
    "http://localhost:5000",
  ),
  siteUrl: cleanUrl(
    process.env.NEXT_PUBLIC_SITE_URL,
    "http://localhost:3000",
  ),
  cloudinaryCloudName:
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "",
  cloudinaryUploadPreset:
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() ?? "",
};

export function isCloudinaryConfigured() {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryUploadPreset);
}

export function apiUrl(path: string) {
  return `${env.apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
