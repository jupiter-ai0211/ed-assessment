import type { JsonArray, JsonObject, JsonValue, ReplaceResult } from "../types/json.js";

const SOURCE = "dog";
const TARGET = "cat";

function isJsonObject(value: JsonValue): value is JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function replaceDogWithCat(value: JsonValue, maxReplacements: number): ReplaceResult {
  let replacements = 0;

  const transform = (input: JsonValue): JsonValue => {
    if (typeof input === "string") {
      if (replacements < maxReplacements && input === SOURCE) {
        replacements += 1;
        return TARGET;
      }

      return input;
    }

    if (Array.isArray(input)) {
      const output: JsonArray = new Array(input.length);

      for (let index = 0; index < input.length; index += 1) {
        output[index] = transform(input[index] as JsonValue);
      }

      return output;
    }

    if (isJsonObject(input)) {
      const output: JsonObject = {};

      for (const [key, nestedValue] of Object.entries(input)) {
        output[key] = transform(nestedValue);
      }

      return output;
    }

    return input;
  };

  return {
    data: transform(value),
    replacements,
  };
}
