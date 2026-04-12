import { describe, expect, it } from "vitest";
import {
  assessAuthStateSnapshot,
  resolveAuthStateAbsolutePath,
} from "./readiness";

describe("assessAuthStateSnapshot", () => {
  it("marks a populated auth state as ready", () => {
    const result = assessAuthStateSnapshot({
      cookies: [{ name: "session" }],
      origins: [],
    });

    expect(result.status).toBe("ready");
    expect(result.message).toMatch(/1 cookies/);
  });

  it("marks an empty auth state as an error", () => {
    const result = assessAuthStateSnapshot({
      cookies: [],
      origins: [],
    });

    expect(result.status).toBe("error");
  });
});

describe("resolveAuthStateAbsolutePath", () => {
  it("keeps auth state paths inside the allowed auth directory", () => {
    const result = resolveAuthStateAbsolutePath(
      "/tmp/broadcast",
      "playwright/auth/x-primary.json",
    );

    expect(result).toBe("/tmp/broadcast/playwright/auth/x-primary.json");
  });

  it("rejects traversal outside the auth directory", () => {
    expect(() =>
      resolveAuthStateAbsolutePath(
        "/tmp/broadcast",
        "playwright/auth/../../outside.json",
      ),
    ).toThrow(/inside playwright\/auth/);
  });
});
