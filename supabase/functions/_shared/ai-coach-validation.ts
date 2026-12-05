const MAX_MESSAGES = 50;
const MAX_TEXT_CHARS = 20_000;
const MAX_IMAGE_CHARS = 9_000_000;
export const ALLOWED_MODES = new Set(["analyze", "failure_analysis", "behavior_engine", "no_mercy", "nutrition_link", "future_self", "recovery_system", "gym_buddy", "build_plan"]);

function normalizeContent(content: unknown) {
  if (typeof content === "string") return content.length <= MAX_TEXT_CHARS ? content : null;
  if (!Array.isArray(content) || content.length < 1 || content.length > 5) return null;
  const normalized = [];
  for (const part of content) {
    if (part?.type === "text" && typeof part.text === "string" && part.text.length <= MAX_TEXT_CHARS) {
      normalized.push({ type: "text", text: part.text });
      continue;
    }
    const url = part?.image_url?.url;
    if (
      part?.type === "image_url" && typeof url === "string" && url.length <= MAX_IMAGE_CHARS &&
      /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)
    ) {
      normalized.push({ type: "image_url", image_url: { url } });
      continue;
    }
    return null;
  }
  return normalized;
}

export function normalizeMessages(value: unknown) {
  if (!Array.isArray(value) || value.length < 1) return null;
  const messages = [];
  for (const message of value) {
    if (message?.role !== "user" && message?.role !== "assistant") return null;
    // Assistant history is text-only; callers cannot inject system/developer roles.
    if (message.role === "assistant" && typeof message.content !== "string") return null;
    const content = normalizeContent(message.content);
    if (content === null) return null;
    messages.push({ role: message.role, content });
  }
  // Keep old installed clients working without sending unlimited model context.
  return messages.slice(-MAX_MESSAGES);
}

