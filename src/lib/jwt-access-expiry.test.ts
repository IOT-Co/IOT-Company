import { decodeJwtAccessExpiresMs } from "@/lib/jwt-access-expiry";
import assert from "node:assert";
import { describe, it } from "node:test";

/** Payload { "exp": 1700000000 } base64url */
const SAMPLE_ACCESS =
  "header." +
  "eyJleHAiOjE3MDAwMDAwMDB9" +
  ".sig";

describe("decodeJwtAccessExpiresMs", () => {
  it("returns exp in ms", () => {
    const ms = decodeJwtAccessExpiresMs(SAMPLE_ACCESS);
    assert.strictEqual(ms, 1700000000_000);
  });

  it("returns null for garbage", () => {
    assert.strictEqual(decodeJwtAccessExpiresMs("not-a-jwt"), null);
  });
});
