import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireUser } from "../_shared/auth.ts";
import { progressPhotoPath } from "../_shared/progress-photo.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const json = (status: number) => new Response(JSON.stringify({ error: "Photo unavailable" }), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "GET") return json(405);

  try {
    const photoId = new URL(req.url).searchParams.get("photoId") ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(photoId)) {
      return json(400);
    }

    const auth = await requireUser(req);
    if ("error" in auth) return json(auth.status);

    // Both queries run as the caller. Database and storage policies therefore
    // authorize every load; no reusable signed URL is issued to the browser.
    const { data: photo, error: photoError } = await auth.supabase
      .from("progress_photos")
      .select("id,user_id,image_url")
      .eq("id", photoId)
      .maybeSingle();
    if (photoError) return json(403);
    if (!photo) return json(404);

    const path = progressPhotoPath(photo.image_url, photo.user_id);
    if (!path) return json(404);

    const { data: file, error: downloadError } = await auth.supabase.storage
      .from("progress-photos")
      .download(path);
    if (downloadError || !file) return json(404);

    return new Response(file, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": file.type || "application/octet-stream",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return json(500);
  }
});
