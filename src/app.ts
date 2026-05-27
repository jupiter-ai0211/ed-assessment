import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import { loadConfig, type AppConfig } from "./config/index.js";
import { HttpError } from "./errors/httpErrors.js";
import { registerReplaceRoute } from "./routes/replaceRoute.js";

function isFastifyError(error: unknown): error is FastifyError {
  return typeof error === "object" && error !== null && "statusCode" in error;
}

function isPayloadTooLargeError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as FastifyError).code === "FST_ERR_CTP_BODY_TOO_LARGE"
  );
}

export function buildApp(config: AppConfig = loadConfig()): FastifyInstance {
  const app = Fastify({
    logger: true,
    bodyLimit: config.maxPayloadSize,
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof HttpError) {
      return reply.status(error.statusCode).send({ error: error.message });
    }

    if (isPayloadTooLargeError(error)) {
      return reply.status(413).send({ error: "Payload too large" });
    }

    const statusCode = isFastifyError(error) ? (error.statusCode ?? 500) : 500;
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (statusCode >= 400 && statusCode < 500) {
      return reply.status(statusCode).send({
        error: message || "Bad Request",
      });
    }

    app.log.error(error);
    return reply.status(500).send({ error: "Internal Server Error" });
  });

  void app.register(async (fastify) => {
    await registerReplaceRoute(fastify, config);
  });

  return app;
}
