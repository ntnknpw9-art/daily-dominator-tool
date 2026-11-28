import { supabase } from "@/integrations/supabase/client";

type Severity = "debug" | "info" | "warn" | "error" | "critical";
type Source =
  | "client"
  | "server"
  | "network"
  | "auth"
  | "db"
  | "payment"
  | "ai"
  | "edge_function"
  | "unknown";

const recent = new Map<string, number>();
const DEDUP_MS = 30_000;
const MAX_MSG = 1000;
const MAX_STACK = 4000;
const SENSITIVE_KEY = /password|passwd|token|secret|authorization|cookie|api[_-]?key|session|email/i;

function shouldThrottle(key: string) {
  const now = Date.now();
  const last = recent.get(key) || 0;
  if (now - last < DEDUP_MS) return true;
  recent.set(key, now);
  if (recent.size > 200) {
    const cutoff = now - DEDUP_MS;
    for (const [k, t] of recent) if (t < cutoff) recent.delete(k);
  }
  return false;
}

export function redactSensitiveText(value: unknown, maxLength = MAX_MSG) {
  return String(value || "Unknown error")
    .replace(/Bearer\s+[^\s,;]+/gi, "Bearer [redacted]")
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[redacted]")
    .replace(/([?&](?:token|access_token|refresh_token|code|api_key)=)[^&\s#]+/gi, "$1[redacted]")
    .slice(0, maxLength);
}

export function sanitizeUrl(value: string, maxLength = 500) {
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.slice(0, maxLength);
  } catch {
    return value.split(/[?#]/, 1)[0].slice(0, maxLength);
  }
}

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (value == null || typeof value === "boolean" || typeof value === "number") return value;
  if (typeof value === "string") return redactSensitiveText(value, 500);
  if (value instanceof Error) return redactSensitiveText(value.message, 500);
  if (depth >= 3) return "[truncated]";
  if (Array.isArray(value)) return value.slice(0, 20).map(item => sanitizeValue(item, depth + 1));
  if (typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value).slice(0, 40)) {
      if (SENSITIVE_KEY.test(key)) output[key] = "[redacted]";
      else if (/^(?:url|href|src)$/i.test(key) && typeof item === "string") output[key] = sanitizeUrl(item, 300);
      else output[key] = sanitizeValue(item, depth + 1);
    }
    return output;
  }
  return String(value).slice(0, 200);
}

export function sanitizeContext(context?: Record<string, unknown>) {
  return context ? sanitizeValue(context) as Record<string, unknown> : null;
}

// Known-benign / environmental noise we never want to log
const IGNORE_PATTERNS: RegExp[] = [
  /Refresh Token Not Found/i,
  /Invalid Refresh Token/i,
  /AuthSessionMissingError/i,
  /Auth session missing/i,
  /ResizeObserver loop/i,
  /Non-Error promise rejection captured/i,
  /Failed to fetch.*lovable\.js/i,
];

export async function logError(opts: {
  message: string;
  severity?: Severity;
  source?: Source;
  stack?: string;
  context?: Record<string, unknown>;
}) {
  try {
    const message = redactSensitiveText(opts.message);
    const severity = opts.severity || "error";
    const source = opts.source || "client";
    const stack = opts.stack ? redactSensitiveText(opts.stack, MAX_STACK) : null;

    if (IGNORE_PATTERNS.some((re) => re.test(message) || (stack && re.test(stack)))) {
      if (/Refresh Token/i.test(message)) {
        try { await supabase.auth.signOut(); } catch {}
      }
      return;
    }

    const dedupKey = `${severity}|${source}|${message}`;
    if (shouldThrottle(dedupKey)) return;

    const { data: { user } } = await supabase.auth.getUser().catch(() => ({ data: { user: null } } as any));

    await supabase.from("app_errors" as any).insert({
      user_id: user?.id ?? null,
      severity,
      source,
      message,
      stack,
      url: typeof window !== "undefined" ? sanitizeUrl(window.location.href) : null,
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 300) : null,
      context: sanitizeContext(opts.context),
    });
  } catch {
    // never let the logger itself crash the app
  }
}

let installed = false;
export function installGlobalErrorLogger() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  window.addEventListener("error", (e) => {
    logError({
      message: e.message || "window.onerror",
      severity: "error",
      source: "client",
      stack: e.error?.stack,
      context: { filename: e.filename, lineno: e.lineno, colno: e.colno },
    });
  });

  window.addEventListener("unhandledrejection", (e: PromiseRejectionEvent) => {
    const reason: any = e.reason;
    const msg = reason?.message || (typeof reason === "string" ? reason : "unhandledrejection");
    logError({ message: msg, severity: "error", source: "client", stack: reason?.stack });
  });

  // Wrap fetch to catch network failures and 5xx without persisting signed URLs.
  const origFetch = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const rawUrl = typeof args[0] === "string" ? args[0] : (args[0] as Request)?.url;
    const url = rawUrl ? sanitizeUrl(rawUrl, 300) : null;
    try {
      const res = await origFetch(...args);
      if (res.status >= 500) {
        logError({
          message: `HTTP ${res.status} ${res.statusText}`,
          severity: "error",
          source: "network",
          context: { url, status: res.status },
        });
      }
      return res;
    } catch (err: any) {
      logError({
        message: err?.message || "fetch failed",
        severity: "warn",
        source: "network",
        stack: err?.stack,
        context: { url },
      });
      throw err;
    }
  };

  // Preserve local console output, but never persist arbitrary object contents.
  const origConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    try {
      const msg = args.map((a) => {
        if (a instanceof Error) return a.message;
        if (typeof a === "string" || typeof a === "number" || typeof a === "boolean") return String(a);
        return "[object omitted]";
      }).join(" ").slice(0, MAX_MSG);
      const stack = args.find((a) => a instanceof Error) as Error | undefined;
      logError({ message: msg, severity: "warn", source: "client", stack: stack?.stack });
    } catch {}
    origConsoleError(...args);
  };
}
