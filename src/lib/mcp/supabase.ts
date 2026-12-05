import { createClient } from "@supabase/supabase-js";
import type { JsonValueInput, ToolContext } from "@lovable.dev/mcp-js";

/**
 * Builds a Supabase client that acts as the signed-in MCP caller.
 * The verified OAuth bearer token is forwarded so RLS runs as that user.
 */
export function supabaseForUser(ctx: ToolContext) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
  const token = ctx.getToken();
  if (!url || !key || !token) throw new Error("Verified caller and backend configuration required");
  return createClient(
    url,
    key,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}

export function unauthenticated() {
  return {
    content: [{ type: "text" as const, text: "לא מחובר. יש להתחבר לחשבון Daily Dominator." }],
    isError: true,
  };
}

export function failure(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

export function ok(text: string, structuredContent?: Record<string, unknown>) {
  return {
    content: [{ type: "text" as const, text }],
    // Supabase rows are JSON values; the newer MCP SDK exposes a recursive JSON type.
    structuredContent: structuredContent as JsonValueInput | undefined,
  };
}

/** Today's date in Asia/Jerusalem as YYYY-MM-DD. */
export function todayInJerusalem() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
