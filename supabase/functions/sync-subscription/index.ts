// Server-side subscription sync. Verifies entitlement with RevenueCat REST API
// using a server-only secret, then writes via service_role. Clients are not
// allowed to write to user_subscriptions directly.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const PREMIUM_ENTITLEMENT = "pro";

const getTime = (dateValue?: string | null) => {
  if (!dateValue) return null;
  const time = new Date(dateValue).getTime();
  return Number.isFinite(time) ? time : null;
};

type RevenueCatSubscriptionState = {
  expires_date?: string | null;
  product_identifier?: string | null;
};

type RevenueCatSubscriber = {
  entitlements?: Record<string, RevenueCatSubscriptionState>;
  subscriptions?: Record<string, RevenueCatSubscriptionState>;
};

const extractPremium = (subscriber: RevenueCatSubscriber) => {
  const entitlements = subscriber?.entitlements ?? {};
  // Single, stable entitlement identifier. No "any active entitlement" fallback.
  const proEntitlement = entitlements[PREMIUM_ENTITLEMENT];
  const proExpires = getTime(proEntitlement?.expires_date);
  const activeEntitlement = proEntitlement && (!proExpires || proExpires > Date.now())
    ? proEntitlement
    : null;

  if (activeEntitlement) {
    return {
      isPremium: true,
      productId: activeEntitlement.product_identifier ?? null,
      expiresAt: activeEntitlement.expires_date ?? null,
    };
  }

  return { isPremium: false, productId: null, expiresAt: null };
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const rcSecret = Deno.env.get("REVENUECAT_SECRET_API_KEY");

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) return json({ error: "Unauthorized" }, 401);

    // Never trust a caller-provided RevenueCat user id or price. The subscriber
    // id and entitlement are derived from the authenticated server-side user.
    const subscriberId = user.id;
    if (!rcSecret) {
      console.error("sync-subscription: RevenueCat secret is not configured");
      return json({ error: "Subscription verification unavailable" }, 500);
    }

    const rcStarted = Date.now();
    const rcRes = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(subscriberId)}`, {
      headers: { Authorization: `Bearer ${rcSecret}` },
    });
    if (!rcRes.ok) {
      console.error("sync-subscription: RevenueCat verification failed", {
        status: rcRes.status,
        elapsedMs: Date.now() - rcStarted,
      });
      return json({ error: "RevenueCat verification failed" }, 502);
    }

    const body = await rcRes.json();
    const premium = extractPremium(body?.subscriber ?? {});
    const admin = createClient(supabaseUrl, serviceKey);
    const { error: upsertError } = await admin.from("user_subscriptions").upsert({
      user_id: user.id,
      is_premium: premium.isPremium,
      product_id: premium.productId,
      expires_at: premium.expiresAt,
      revenuecat_user_id: subscriberId,
    }, { onConflict: "user_id" });

    if (upsertError) {
      console.error("sync-subscription: subscription upsert failed", upsertError.code);
      return json({ error: "Subscription sync failed" }, 500);
    }

    return json(premium);
  } catch {
    console.error("sync-subscription: unhandled error");
    return json({ error: "An internal error occurred. Please try again." }, 500);
  }
});
