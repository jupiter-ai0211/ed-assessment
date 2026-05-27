import { describe, expect, it } from "vitest";
import { replaceDogWithCat } from "../../src/services/replaceDogWithCat.js";

describe("replaceDogWithCat", () => {
  it("replaces a top-level dog string", () => {
    const result = replaceDogWithCat("dog", 10);

    expect(result).toEqual({
      data: "cat",
      replacements: 1,
    });
  });

  it("does not replace non-dog strings", () => {
    const result = replaceDogWithCat("cat", 10);

    expect(result).toEqual({
      data: "cat",
      replacements: 0,
    });
  });

  it("does not replace partial or differently cased matches", () => {
    const result = replaceDogWithCat(["dog", "hotdog", "my dog", "Dog"], 10);

    expect(result).toEqual({
      data: ["cat", "hotdog", "my dog", "Dog"],
      replacements: 1,
    });
  });

  it("replaces nested object values", () => {
    const result = replaceDogWithCat(
      {
        a: "dog",
        b: {
          c: "dog",
        },
      },
      10,
    );

    expect(result).toEqual({
      data: {
        a: "cat",
        b: {
          c: "cat",
        },
      },
      replacements: 2,
    });
  });

  it("replaces nested array values", () => {
    const result = replaceDogWithCat(["dog", ["dog", "dog"]], 10);

    expect(result).toEqual({
      data: ["cat", ["cat", "cat"]],
      replacements: 3,
    });
  });

  it("respects max replacements", () => {
    const result = replaceDogWithCat(["dog", "dog", "dog"], 2);

    expect(result).toEqual({
      data: ["cat", "cat", "dog"],
      replacements: 2,
    });
  });

  it("allows zero replacements", () => {
    const result = replaceDogWithCat(["dog", "dog"], 0);

    expect(result).toEqual({
      data: ["dog", "dog"],
      replacements: 0,
    });
  });

  it("does not replace object keys", () => {
    const result = replaceDogWithCat({ dog: "dog" }, 10);

    expect(result).toEqual({
      data: { dog: "cat" },
      replacements: 1,
    });
  });

  it("preserves other primitive values", () => {
    const result = replaceDogWithCat(
      {
        a: null,
        b: true,
        c: false,
        d: 123,
        e: "dog",
      },
      10,
    );

    expect(result).toEqual({
      data: {
        a: null,
        b: true,
        c: false,
        d: 123,
        e: "cat",
      },
      replacements: 1,
    });
  });

  it("does not mutate the input object", () => {
    const input = { animals: ["dog", "bird"] };
    const copy = structuredClone(input);

    replaceDogWithCat(input, 10);

    expect(input).toEqual(copy);
  });
});
