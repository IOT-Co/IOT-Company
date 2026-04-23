import { describe, expect, it } from "vitest";
import { passwordStrengthLabel, passwordStrengthScore } from "./passwordStrength";

describe("passwordStrengthScore", () => {
  it("returns 0 for empty", () => {
    expect(passwordStrengthScore("")).toBe(0);
  });

  it("counts length and character classes", () => {
    expect(passwordStrengthScore("abcdefgh")).toBe(2); // len + lower
    expect(passwordStrengthScore("abcdefgH")).toBe(3); // + upper
    expect(passwordStrengthScore("abcdefgH1")).toBe(4); // + digit
  });
});

describe("passwordStrengthLabel", () => {
  it("maps scores to labels", () => {
    expect(passwordStrengthLabel(0)).toBe("Enter a password");
    expect(passwordStrengthLabel(4)).toBe("Strong");
  });
});
