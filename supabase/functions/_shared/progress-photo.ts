export function progressPhotoPath(imageUrl: string, ownerId: string): string | null {
  const marker = "/progress-photos/";
  const markerIndex = imageUrl.indexOf(marker);
  if (markerIndex < 0) return null;
  const path = imageUrl.slice(markerIndex + marker.length).split(/[?#]/, 1)[0];
  if (!path.startsWith(`${ownerId}/`) || path.length <= ownerId.length + 1) return null;
  if (path.includes("..") || path.includes("\\") || path.includes("\0")) return null;
  return path;
}
