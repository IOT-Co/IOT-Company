import { afterEach, describe, expect, it, vi } from "vitest";

import {
  formatDrfErrorResponse,
  postAiAnalyzeReadings,
} from "@/lib/api/aiMonitoring";

describe("formatDrfErrorResponse", () => {
  it("returns trimmed string detail", () => {
    expect(formatDrfErrorResponse(400, { detail: "  Bad request  " })).toBe(
      "Bad request",
    );
  });

  it("joins array detail entries", () => {
    expect(
      formatDrfErrorResponse(400, {
        detail: ["first", { nested: 1 }],
      }),
    ).toBe('first; {"nested":1}');
  });

  it("formats string field errors", () => {
    expect(
      formatDrfErrorResponse(400, {
        email: "Enter a valid email address.",
      }),
    ).toBe("email: Enter a valid email address.");
  });

  it("formats list field errors", () => {
    expect(
      formatDrfErrorResponse(400, {
        password: ["too short", "too common"],
      }),
    ).toBe("password: too short, too common");
  });

  it("combines multiple fields and ignores empty detail", () => {
    expect(
      formatDrfErrorResponse(422, {
        detail: "",
        name: "required",
        code: "invalid",
      }),
    ).toBe("name: required code: invalid");
  });

  it("falls back to HTTP status when body is not an object", () => {
    expect(formatDrfErrorResponse(503, null)).toBe(
      "Request failed (HTTP 503).",
    );
    expect(formatDrfErrorResponse(500, "plain")).toBe(
      "Request failed (HTTP 500).",
    );
  });

  it("falls back when object has no usable message", () => {
    expect(formatDrfErrorResponse(403, { detail: [] })).toBe(
      "Request failed (HTTP 403).",
    );
  });
});

describe("postAiAnalyzeReadings", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns Django success body (website → Django OpenAI path)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            analysis: "Stable trend.",
            model: "gpt-4o-mini",
            readings_used: 3,
            error: null,
          }),
      }),
    );

    const out = await postAiAnalyzeReadings(
      "http://127.0.0.1:8000",
      "tok",
      { device_id: 9, limit: 10 },
    );
    expect(out.analysis).toBe("Stable trend.");
    expect(out.readings_used).toBe(3);
    expect(out.error).toBeNull();
    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/ai/analyze/",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer tok",
        }),
        body: JSON.stringify({ device_id: 9, limit: 10 }),
      }),
    );
  });

  it("maps HTTP errors via formatDrfErrorResponse", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        json: () => Promise.resolve({ detail: "Not allowed." }),
      }),
    );

    const out = await postAiAnalyzeReadings(
      "http://127.0.0.1:8000",
      "tok",
      { device_id: 1 },
    );
    expect(out.analysis).toBeNull();
    expect(out.readings_used).toBe(0);
    expect(out.error).toBe("Not allowed.");
  });

  it("returns network error when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));

    const out = await postAiAnalyzeReadings(
      "http://127.0.0.1:8000",
      "tok",
      { device_id: 1 },
    );
    expect(out.analysis).toBeNull();
    expect(out.error).toContain("Network error");
  });
});
