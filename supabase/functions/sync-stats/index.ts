import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing auth" }, 401);

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(token);
    if (claimsErr || !claimsData?.claims?.sub) return json({ error: "Unauthorized" }, 401);

    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    // The supplied season number and streak are deliberately ignored. The RPC
    // derives stats from completed rows and can only create the current season.
    const syncSeason = Object.prototype.hasOwnProperty.call(body, "season_number");
    const { data, error } = await userClient.rpc("sync_my_stats", { _sync_season: syncSeason });
    if (error) {
      console.error("sync-stats: server calculation failed", error.code);
      return json({ error: "Failed to sync stats" }, 500);
    }
    return json(data);
  } catch {
    console.error("sync-stats: unhandled error");
    return json({ error: "An internal error occurred" }, 500);
  }
});
