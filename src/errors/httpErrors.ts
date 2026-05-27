export class HttpError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string) {
    super(message, 400);
    this.name = "BadRequestError";
  }
}

export class PayloadTooLargeError extends HttpError {
  constructor(message = "Payload too large") {
    super(message, 413);
    this.name = "PayloadTooLargeError";
  }
}

export function parseMaxReplacements(
  rawValue: string | undefined,
  defaultMaxReplacements: number,
  maxAllowedReplacements: number,
): number {
  if (rawValue === undefined) {
    return defaultMaxReplacements;
  }

  if (!/^\d+$/.test(rawValue)) {
    throw new BadRequestError("Invalid maxReplacements. Must be a non-negative integer.");
  }

  const parsed = Number.parseInt(rawValue, 10);

  if (parsed < 0) {
    throw new BadRequestError("Invalid maxReplacements. Must be a non-negative integer.");
  }

  if (parsed > maxAllowedReplacements) {
    throw new BadRequestError(
      `Invalid maxReplacements. Must not exceed ${maxAllowedReplacements}.`,
    );
  }

  return parsed;
}
