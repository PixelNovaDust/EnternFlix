
type AppEnv = "development" | "test" | "production";
type LogLevel = "debug" | "info" | "warn" | "error" | "off";

interface AppConfig {
  appEnv: AppEnv;
  isProd: boolean;
  isDev: boolean;
  isTest: boolean;
  logLevel: LogLevel;
  app: {
    version: string;
  };
  http: {
    timeoutMs: number;
  };
  customApi: {
    baseUrl: string;
    imageBaseUrl: string;
  };
  images: {
    extraHosts: string[];
    remoteHostWildcard: string;
  };
}

function requireValue(name: string, value: string | undefined): string {
  if (value && value.length > 0) return value;
  const message = `[config] Missing required environment variable: ${name}`;
  if (typeof window === "undefined") {
    throw new Error(message);
  }
  console.error(message);
  return "";
}

function withDefault(value: string | undefined, fallback: string): string {
  return value && value.length > 0 ? value : fallback;
}

function parseInteger(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function parseList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const VALID_LOG_LEVELS: LogLevel[] = ["debug", "info", "warn", "error", "off"];

function parseLogLevel(
  value: string | undefined,
  fallback: LogLevel,
): LogLevel {
  if (value && (VALID_LOG_LEVELS as string[]).includes(value)) {
    return value as LogLevel;
  }
  return fallback;
}

const nodeEnv = (process.env.NODE_ENV ?? "development") as AppEnv;

export const config: AppConfig = {
  appEnv: nodeEnv,
  isProd: nodeEnv === "production",
  isDev: nodeEnv === "development",
  isTest: nodeEnv === "test",
  logLevel: parseLogLevel(
    process.env.NEXT_PUBLIC_LOG_LEVEL,
    nodeEnv === "production" ? "error" : "debug",
  ),
  app: {
    version: withDefault(process.env.NEXT_PUBLIC_APP_VERSION, ""),
  },
  http: {

    timeoutMs: parseInteger(process.env.NEXT_PUBLIC_HTTP_TIMEOUT_MS, 10_000),
  },
  customApi: {

    baseUrl: requireValue(
      "NEXT_PUBLIC_CUSTOM_API_URL",
      process.env.NEXT_PUBLIC_CUSTOM_API_URL,
    ),
    imageBaseUrl: requireValue(
      "NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL",
      process.env.NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL,
    ),
  },
  images: {
    extraHosts: parseList(process.env.NEXT_PUBLIC_IMAGE_HOSTS),
    remoteHostWildcard: withDefault(
      process.env.NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD,
      "",
    ),
  },
};

export type { AppConfig, AppEnv, LogLevel };
