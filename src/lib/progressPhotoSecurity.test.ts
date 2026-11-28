import { describe, expect, it } from "vitest";
import { MAX_PROGRESS_PHOTO_BYTES, progressPhotoPath, validateProgressPhotoFile } from "./progressPhotoSecurity";

describe("progress photo security", () => {
  it("strips signed URL credentials and preserves the owned object path", () => {
    expect(progressPhotoPath("https://example.test/progress-photos/user-1/photo.jpg?token=secret#fragment", "user-1"))
      .toBe("user-1/photo.jpg");
  });

  it("rejects an object outside the photo owner's folder", () => {
    expect(progressPhotoPath("https://example.test/progress-photos/user-2/private.jpg", "user-1")).toBeNull();
  });

  it("rejects executable or unsupported upload types", () => {
    expect(validateProgressPhotoFile({ type: "image/svg+xml", size: 1000 })).toBeTruthy();
    expect(validateProgressPhotoFile({ type: "text/html", size: 1000 })).toBeTruthy();
  });

  it("enforces the 10MB upload ceiling and accepts supported images", () => {
    expect(validateProgressPhotoFile({ type: "image/jpeg", size: MAX_PROGRESS_PHOTO_BYTES + 1 })).toBeTruthy();
    expect(validateProgressPhotoFile({ type: "image/webp", size: 1024 })).toBeNull();
  });
});
