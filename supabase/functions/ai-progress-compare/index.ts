import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireUser } from "../_shared/auth.ts";
import { progressPhotoPath } from "../_shared/progress-photo.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = await requireUser(req);
    if ('error' in auth) {
      return new Response(JSON.stringify({ error: auth.error }), {
        status: auth.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const rawBody = await req.text();
    if (rawBody.length > 9_000_000) {
      return new Response(JSON.stringify({ error: "Request too large" }), { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    let body: any;
    try { body = JSON.parse(rawBody); } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const { beforeDate, afterDate, goal, targetUrl } = body ?? {};
    let { beforePhotoId, afterPhotoId } = body ?? {};
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    // Older installed apps send storage URLs. Resolve those only against
    // caller-owned rows so the security update preserves their comparison flow.
    if (beforePhotoId === undefined && afterPhotoId === undefined) {
      const legacyPaths = [body?.beforeUrl, body?.afterUrl].map((url) =>
        typeof url === "string" && url.length <= 2000
          ? progressPhotoPath(url, auth.user.id)
          : null
      );
      if (legacyPaths.every(Boolean)) {
        const canonicalUrls = legacyPaths.map((path) =>
          auth.supabase.storage.from("progress-photos").getPublicUrl(path ?? "").data.publicUrl
        );
        const { data: legacyPhotos } = await auth.supabase.from("progress_photos")
          .select("id,image_url")
          .eq("user_id", auth.user.id)
          .in("image_url", canonicalUrls);
        beforePhotoId = legacyPhotos?.find((photo) => photo.image_url === canonicalUrls[0])?.id;
        afterPhotoId = legacyPhotos?.find((photo) => photo.image_url === canonicalUrls[1])?.id;
      }
    }
    if (!uuidPattern.test(beforePhotoId) || !uuidPattern.test(afterPhotoId) || beforePhotoId === afterPhotoId) {
      return new Response(JSON.stringify({ error: "Invalid photo ids" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!['cut', 'recomp', 'bulk'].includes(goal)) {
      return new Response(JSON.stringify({ error: "Invalid goal" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (![beforeDate, afterDate].every((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))) {
      return new Response(JSON.stringify({ error: "Invalid dates" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    // Only allow image URLs from our own Supabase storage to prevent SSRF via the AI gateway.
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const storagePrefix = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/` : "";
    const isAllowedUrl = (u: unknown): u is string => {
      if (typeof u !== "string" || u.length > 2000) return false;
      try {
        const parsed = new URL(u);
        if (parsed.protocol !== "https:") return false;
        return storagePrefix.length > 0 && u.startsWith(storagePrefix);
      } catch { return false; }
    };
    const isAllowedTarget = (value: unknown) =>
      isAllowedUrl(value) || (
        typeof value === 'string' && value.length <= 7_000_000 &&
        /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
      );
    if (targetUrl !== undefined && targetUrl !== null && targetUrl !== "" && !isAllowedTarget(targetUrl)) {
      return new Response(JSON.stringify({ error: "Invalid image URL" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Only the owner's database rows are accepted. Short-lived URLs are created
    // inside this function for the AI gateway and are never returned to the browser.
    const { data: ownedPhotos, error: photosError } = await auth.supabase
      .from("progress_photos")
      .select("id,user_id,image_url")
      .in("id", [beforePhotoId, afterPhotoId])
      .eq("user_id", auth.user.id);
    if (photosError || !ownedPhotos || ownedPhotos.length !== 2) {
      return new Response(JSON.stringify({ error: "Photos unavailable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const signOwnedPhoto = async (photoId: string) => {
      const photo = ownedPhotos.find((item) => item.id === photoId);
      const path = photo ? progressPhotoPath(photo.image_url, photo.user_id) : null;
      if (!path) throw new Error("Invalid owned photo path");
      const { data, error } = await auth.supabase.storage.from("progress-photos").createSignedUrl(path, 60);
      if (error || !data?.signedUrl) throw new Error("Owned photo signing failed");
      return data.signedUrl;
    };
    const [beforeUrl, afterUrl] = await Promise.all([
      signOwnedPhoto(beforePhotoId),
      signOwnedPhoto(afterPhotoId),
    ]);

    const goalText = goal === 'cut'
      ? 'חיטוב — ירידה באחוזי שומן תוך שמירה על מסת שריר'
      : goal === 'recomp'
        ? 'ריקומפוזיציה — בניית שריר במקביל לירידה באחוזי שומן'
        : goal === 'bulk'
          ? 'העלאת מסה — בניית מסת שריר מקסימלית (עליה בקלוריות, עודף קלורי)'
          : 'מראה אסתטי כללי';

    const systemPrompt = `אתה מאמן כושר ותזונה מקצועי ברמה עולמית. עברית בלבד. ישיר, כנה, ומדויק.
המטרה של המתאמן: ${goalText}.
קיבלת שתי תמונות: "לפני" (${beforeDate || 'לא ידוע'}) ו-"אחרי" (${afterDate || 'לא ידוע'}).
נתח לעומק את ההבדלים הוויזואליים — שריר, אחוז שומן, יציבה, סימטריה, ווסקולריות, חיטוב.
תן ציון התקדמות לקראת מראה של 100% (אסתטי, מחוטב, מסת שריר טובה).

פורמט תשובה (Markdown מלא):

### 📊 ניתוח השוואה
**לפני:** ${beforeDate || 'לא ידוע'} → **אחרי:** ${afterDate || 'לא ידוע'}

### 💪 שינויים שזיהיתי
- [שינוי קונקרטי 1]
- [שינוי קונקרטי 2]
- [שינוי קונקרטי 3]
- [שינוי קונקרטי 4]

### 📈 ציון נוכחי לקראת 100%
**[X]/100**
[הסבר קצר למה הציון הזה]

### ⚠️ נקודות חולשה עיקריות
1. [נקודה 1 — איזה אזור בגוף]
2. [נקודה 2]
3. [נקודה 3]

### 🍽️ תפריט מומלץ ל${goalText}
**קלוריות יומיות מומלצות:** [טווח]
**חלוקת מאקרו:** חלבון [Xg], פחמימות [Xg], שומן [Xg]

**ארוחת בוקר:** [דוגמה ספציפית]
**ארוחת ביניים:** [דוגמה]
**צהריים:** [דוגמה]
**לפני אימון:** [דוגמה]
**אחרי אימון:** [דוגמה]
**ערב:** [דוגמה]

**טיפים תזונתיים:**
- [טיפ 1]
- [טיפ 2]
- [טיפ 3]

### 🏋️ תוכנית אימונים מומלצת
**תדירות:** [X ימים בשבוע]
**חלוקה (split):** [Push/Pull/Legs / Upper/Lower / וכו']

**יום 1 — [שם]:**
- [תרגיל] — [סטים]x[חזרות]
- [תרגיל] — [סטים]x[חזרות]
- [תרגיל] — [סטים]x[חזרות]

**יום 2 — [שם]:**
- [תרגיל] — [סטים]x[חזרות]
- [תרגיל] — [סטים]x[חזרות]
- [תרגיל] — [סטים]x[חזרות]

**יום 3 — [שם]:**
- [תרגיל] — [סטים]x[חזרות]
- [תרגיל] — [סטים]x[חזרות]
- [תרגיל] — [סטים]x[חזרות]

**קרדיו:** [המלצה ספציפית — HIIT / LISS / כמה דקות]

### 🎯 פוקוס לאזורי החולשה
- [תרגיל ספציפי לחולשה 1]
- [תרגיל ספציפי לחולשה 2]
- [תרגיל ספציפי לחולשה 3]

### ⏱️ זמן משוער ל-100%
[X שבועות/חודשים] אם תעקוב אחרי התוכנית במלואה.

### 🔥 משפט סיום
[משפט קצר, חד, מוטיבציוני]

${targetUrl ? `### 🎯 חשוב: קיבלת גם תמונת יעד (תמונה שלישית)
נתח את הפער בין מצב "אחרי" לתמונת היעד. תאר ספציפית מה צריך להשתנות (מסת שריר באזורים מסוימים, אחוז שומן, סימטריה). הוסף סעיף נוסף בתשובה:

### 🎯 ניתוח מול היעד
- **פער עיקרי:** [תיאור]
- **מה חסר במסת השריר:** [אזורים ספציפיים]
- **פער באחוזי שומן:** [הערכה]
- **התאמת התוכנית ליעד:** [איך התפריט/אימון לעיל מותאמים בדיוק ליעד הזה]
` : ''}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        max_tokens: 4000,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: `תמונה 1 — לפני (${beforeDate || ''}):` },
              { type: "image_url", image_url: { url: beforeUrl } },
              { type: "text", text: `תמונה 2 — אחרי (${afterDate || ''}):` },
              { type: "image_url", image_url: { url: afterUrl } },
              ...(targetUrl ? [
                { type: "text", text: `תמונה 3 — היעד שאני רוצה להגיע אליו:` },
                { type: "image_url", image_url: { url: targetUrl } },
              ] : []),
              { type: "text", text: `נתח את ההתקדמות. מטרה: ${goalText}.${targetUrl ? ' כוון אותי ספציפית לעבר תמונת היעד.' : ''} תן ניתוח מלא לפי הפורמט.` },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error("ai-progress-compare: gateway error", response.status);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "יותר מדי בקשות. נסה שוב בעוד דקה." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "נדרש תשלום ב-Lovable AI." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "שגיאת AI" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const analysis = data.choices?.[0]?.message?.content || "לא התקבל ניתוח";

    return new Response(JSON.stringify({ analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Error:", e);
    return new Response(JSON.stringify({ error: "אירעה שגיאה פנימית. נסה שוב." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
