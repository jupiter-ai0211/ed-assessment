import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../src/app.js";
import type { AppConfig } from "../../src/config/index.js";
import type { FastifyInstance } from "fastify";

const testConfig: AppConfig = {
  defaultMaxReplacements: 1000,
  maxAllowedReplacements: 100000,
  maxPayloadSize: 1024,
  port: 3000,
  host: "127.0.0.1",
};

describe("POST /replace", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = buildApp(testConfig);
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it("returns transformed payload and metadata", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace?maxReplacements=2",
      payload: {
        animals: ["dog", "dog", "dog"],
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: {
        animals: ["cat", "cat", "dog"],
      },
      replacements: 2,
      maxReplacements: 2,
    });
  });

  it("uses the default max replacements when query param is omitted", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace",
      payload: {
        animals: ["dog", "dog"],
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: {
        animals: ["cat", "cat"],
      },
      replacements: 2,
      maxReplacements: 1000,
    });
  });

  it.each(["-1", "abc", "1.5"])(
    "returns 400 for invalid maxReplacements=%s",
    async (maxReplacements) => {
      const response = await app.inject({
        method: "POST",
        url: `/replace?maxReplacements=${maxReplacements}`,
        payload: { value: "dog" },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        error: "Invalid maxReplacements. Must be a non-negative integer.",
      });
    },
  );

  it("returns 400 for malformed JSON", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace",
      headers: {
        "content-type": "application/json",
      },
      payload: "{ invalid json",
    });

    expect(response.statusCode).toBe(400);
  });

  it("handles an empty object", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace",
      payload: {},
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: {},
      replacements: 0,
      maxReplacements: 1000,
    });
  });

  it("handles an empty array", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace",
      payload: [],
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: [],
      replacements: 0,
      maxReplacements: 1000,
    });
  });

  it("handles top-level primitive JSON values", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace",
      headers: {
        "content-type": "application/json",
      },
      payload: JSON.stringify("dog"),
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: "cat",
      replacements: 1,
      maxReplacements: 1000,
    });
  });

  it("returns 413 when payload exceeds configured limit", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/replace",
      payload: {
        content: "x".repeat(2000),
      },
    });

    expect(response.statusCode).toBe(413);
    expect(response.json()).toEqual({
      error: "Payload too large",
    });
  });
});
