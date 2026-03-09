import { createPublicClient, http, webSocket } from "viem";
import { arcTestnet } from "viem/chains";
import type { AppConfig } from "../types.js";

export const chain = arcTestnet;

export function createClient(config: AppConfig) {
  const transport = config.wsUrl ? webSocket(config.wsUrl) : http(config.rpcUrl, { batch: true });

  return createPublicClient({ chain, transport });
}
