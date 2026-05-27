export interface AppConfig {
  defaultMaxReplacements: number;
  maxAllowedReplacements: number;
  maxPayloadSize: number;
  port: number;
  host: string;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < 0) {
    return fallback;
  }

  return parsed;
}

function parsePayloadSize(value: string | undefined, fallback: number): number {
  if (value === undefined) {
    return fallback;
  }

  const trimmed = value.trim().toLowerCase();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)(b|kb|mb|gb)?$/);

  if (!match) {
    return fallback;
  }

  const amount = Number.parseFloat(match[1] ?? "0");
  const unit = match[2] ?? "b";

  const multipliers: Record<string, number> = {
    b: 1,
    kb: 1024,
    mb: 1024 * 1024,
    gb: 1024 * 1024 * 1024,
  };

  return Math.floor(amount * (multipliers[unit] ?? 1));
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    defaultMaxReplacements: parsePositiveInt(env.DEFAULT_MAX_REPLACEMENTS, 1000),
    maxAllowedReplacements: parsePositiveInt(env.MAX_ALLOWED_REPLACEMENTS, 100000),
    maxPayloadSize: parsePayloadSize(env.MAX_PAYLOAD_SIZE, 1024 * 1024),
    port: parsePositiveInt(env.PORT, 3000),
    host: env.HOST ?? "0.0.0.0",
  };
}
