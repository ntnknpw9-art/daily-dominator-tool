import { supabase } from "@/integrations/supabase/client";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function progressPhotoEndpoint(baseUrl: string, photoId: string): string | null {
  if (!UUID_PATTERN.test(photoId)) return null;
  const endpoint = new URL("/functions/v1/progress-photo", baseUrl);
  endpoint.searchParams.set("photoId", photoId);
  return endpoint.toString();
}

/** Loads a private image into a local object URL after a fresh server authorization. */
export async function loadProgressPhoto(photoId: string): Promise<string | null> {
  const endpoint = progressPhotoEndpoint(import.meta.env.VITE_SUPABASE_URL, photoId);
  if (!endpoint) return null;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) return null;

  try {
    const response = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return URL.createObjectURL(await response.blob());
  } catch {
    return null;
  }
}
