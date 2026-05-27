import { describe, expect, it } from "vitest";
import { BadRequestError, parseMaxReplacements } from "../../src/errors/httpErrors.js";

describe("parseMaxReplacements", () => {
  it("returns the default when query param is missing", () => {
    expect(parseMaxReplacements(undefined, 1000, 100000)).toBe(1000);
  });

  it("parses a valid integer", () => {
    expect(parseMaxReplacements("5", 1000, 100000)).toBe(5);
  });

  it("throws for invalid values", () => {
    expect(() => parseMaxReplacements("abc", 1000, 100000)).toThrow(BadRequestError);
    expect(() => parseMaxReplacements("-1", 1000, 100000)).toThrow(BadRequestError);
    expect(() => parseMaxReplacements("1.5", 1000, 100000)).toThrow(BadRequestError);
  });

  it("throws when value exceeds configured maximum", () => {
    expect(() => parseMaxReplacements("100001", 1000, 100000)).toThrow(BadRequestError);
  });
});
