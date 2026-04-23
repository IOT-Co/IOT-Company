import { describe, expect, it } from "vitest";

import { getSafeInternalPath } from "@/lib/safe-callback-url";

describe("getSafeInternalPath", () => {
  describe("returns fallback for invalid inputs", () => {
    it("returns /dashboard for null", () => {
      expect(getSafeInternalPath(null)).toBe("/dashboard");
    });

    it("returns /dashboard for undefined", () => {
      expect(getSafeInternalPath(undefined)).toBe("/dashboard");
    });

    it("returns /dashboard for non-string (number cast as any)", () => {
      expect(getSafeInternalPath(42 as unknown as string)).toBe("/dashboard");
    });

    it("returns /dashboard for empty string", () => {
      expect(getSafeInternalPath("")).toBe("/dashboard");
    });

    it("returns /dashboard for relative path without leading slash", () => {
      expect(getSafeInternalPath("dashboard")).toBe("/dashboard");
    });

    it("returns /dashboard for protocol-relative URL //evil.com", () => {
      expect(getSafeInternalPath("//evil.com")).toBe("/dashboard");
    });

    it("returns /dashboard for https:// absolute URL", () => {
      expect(getSafeInternalPath("https://evil.com/steal")).toBe("/dashboard");
    });

    it("returns /dashboard for path containing ://", () => {
      expect(getSafeInternalPath("/path://weird")).toBe("/dashboard");
    });

    it("returns /dashboard for path containing backslash", () => {
      expect(getSafeInternalPath("/path\\evil")).toBe("/dashboard");
    });

    it("returns /dashboard for whitespace-only string", () => {
      expect(getSafeInternalPath("   ")).toBe("/dashboard");
    });
  });

  describe("returns the path for valid inputs", () => {
    it("returns /dashboard for the literal /dashboard path", () => {
      expect(getSafeInternalPath("/dashboard")).toBe("/dashboard");
    });

    it("returns a deep nested path unchanged", () => {
      expect(getSafeInternalPath("/dashboard/projects/42")).toBe(
        "/dashboard/projects/42",
      );
    });

    it("trims surrounding whitespace from a valid path", () => {
      expect(getSafeInternalPath("  /dashboard  ")).toBe("/dashboard");
    });

    it("preserves query string in valid paths", () => {
      expect(
        getSafeInternalPath("/sign-in?callbackUrl=%2Fdashboard"),
      ).toBe("/sign-in?callbackUrl=%2Fdashboard");
    });

    it("returns /sign-in as a valid path", () => {
      expect(getSafeInternalPath("/sign-in")).toBe("/sign-in");
    });
  });

  describe("custom fallback parameter", () => {
    it("uses custom fallback when value is null", () => {
      expect(getSafeInternalPath(null, "/home")).toBe("/home");
    });

    it("uses custom fallback when value is invalid (protocol-relative)", () => {
      expect(getSafeInternalPath("//evil.com", "/home")).toBe("/home");
    });

    it("ignores custom fallback when value is valid", () => {
      expect(getSafeInternalPath("/projects", "/home")).toBe("/projects");
    });
  });
});
