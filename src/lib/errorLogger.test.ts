import { describe, expect, it } from "vitest";
import { redactSensitiveText, sanitizeContext, sanitizeUrl } from "./errorLogger";

describe("error telemetry privacy", () => {
  it("removes query strings and fragments from persisted URLs", () => {
    expect(sanitizeUrl("https://dailydominator.org/reset-password?access_token=secret#recovery"))
      .toBe("https://dailydominator.org/reset-password");
  });

  it("redacts bearer tokens and signed URL parameters from messages", () => {
    expect(redactSensitiveText("Bearer abc.def.ghi https://x.test/a?token=secret")).not.toContain("secret");
    expect(redactSensitiveText("Bearer abc.def.ghi")).toBe("Bearer [redacted]");
  });

  it("redacts sensitive nested context values without removing safe diagnostics", () => {
    const context = sanitizeContext({
      status: 500,
      password: "private",
      nested: { access_token: "private", reason: "timeout" },
    });
    expect(context).toMatchObject({ status: 500, password: "[redacted]" });
    expect(JSON.stringify(context)).not.toContain("private");
    expect(JSON.stringify(context)).toContain("timeout");
  });
});
