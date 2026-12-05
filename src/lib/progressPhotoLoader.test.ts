import { describe, expect, it } from "vitest";
import { progressPhotoEndpoint } from "./progressPhotoLoader";

describe("progress photo authenticated loading", () => {
  it("addresses a photo by id without embedding credentials or a storage path", () => {
    const id = "123e4567-e89b-42d3-a456-426614174000";
    const endpoint = progressPhotoEndpoint("https://backend.example", id);
    if (!endpoint) throw new Error("Expected a valid photo endpoint");
    const url = new URL(endpoint);
    expect(url.origin).toBe("https://backend.example");
    expect(url.pathname).toBe("/functions/v1/progress-photo");
    expect(url.searchParams.get("photoId")).toBe(id);
    expect(url.searchParams.has("token")).toBe(false);
  });

  it("rejects malformed and non-photo identifiers", () => {
    expect(progressPhotoEndpoint("https://backend.example", "../../private")).toBeNull();
    expect(progressPhotoEndpoint("https://backend.example", "not-a-uuid")).toBeNull();
  });
});
