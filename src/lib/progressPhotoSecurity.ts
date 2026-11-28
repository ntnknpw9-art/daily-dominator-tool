export const MAX_PROGRESS_PHOTO_BYTES = 10 * 1024 * 1024;

export const PROGRESS_PHOTO_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function validateProgressPhotoFile(file: { type: string; size: number }): string | null {
  if (!PROGRESS_PHOTO_EXTENSIONS[file.type]) return "ניתן להעלות רק תמונות JPEG, PNG או WebP";
  if (file.size <= 0 || file.size > MAX_PROGRESS_PHOTO_BYTES) return "כל תמונה חייבת להיות בגודל 1KB–10MB";
  return null;
}

export function progressPhotoPath(imageUrl: string, ownerId: string): string | null {
  const marker = "/progress-photos/";
  const markerIndex = imageUrl.indexOf(marker);
  if (markerIndex < 0) return null;
  const path = imageUrl.slice(markerIndex + marker.length).split(/[?#]/, 1)[0];
  return path.startsWith(`${ownerId}/`) && path.length > ownerId.length + 1 ? path : null;
}
