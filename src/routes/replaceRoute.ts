import type { FastifyInstance } from "fastify";
import type { AppConfig } from "../config/index.js";
import { BadRequestError, parseMaxReplacements } from "../errors/httpErrors.js";
import { replaceDogWithCat } from "../services/replaceDogWithCat.js";
import type { JsonValue } from "../types/json.js";

export interface ReplaceResponse {
  data: JsonValue;
  replacements: number;
  maxReplacements: number;
}

export async function registerReplaceRoute(
  app: FastifyInstance,
  config: AppConfig,
): Promise<void> {
  app.post<{ Querystring: { maxReplacements?: string }; Body: JsonValue; Reply: ReplaceResponse }>(
    "/replace",
    async (request, reply) => {
      const maxReplacements = parseMaxReplacements(
        request.query.maxReplacements,
        config.defaultMaxReplacements,
        config.maxAllowedReplacements,
      );

      if (request.body === undefined) {
        throw new BadRequestError("Request body must be valid JSON.");
      }

      const payload = request.body as JsonValue;

      const { data, replacements } = replaceDogWithCat(payload, maxReplacements);

      return reply.status(200).send({
        data,
        replacements,
        maxReplacements,
      });
    },
  );
}
