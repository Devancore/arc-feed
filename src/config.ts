import type { AppConfig } from "./types.js";

export function loadConfig(): AppConfig {
  const rpcUrl = requiredEnv("RPC_URL");
  const pollingIntervalMs = Number(process.env.POLLING_INTERVAL_MS ?? "2000");
  const wsUrl = process.env.WS_URL || undefined;
  const startBlock = process.env.START_BLOCK ? BigInt(process.env.START_BLOCK) : undefined;

  const config: AppConfig = { rpcUrl, pollingIntervalMs };
  if (wsUrl) config.wsUrl = wsUrl;
  if (startBlock !== undefined) config.startBlock = startBlock;

  return config;
}

function requiredEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}
