import type { PublicClient } from "viem";
import type { AppConfig } from "../types.js";

export async function* watchBlocks(
  client: PublicClient,
  config: AppConfig,
): AsyncGenerator<bigint> {
  // Backfill phase
  if (config.startBlock !== undefined) {
    let current = config.startBlock;
    const latest = await client.getBlockNumber();
    while (current <= latest) {
      yield current;
      current++;
    }
  }

  // Live phase
  let lastSeen = await client.getBlockNumber();

  while (true) {
    await sleep(config.pollingIntervalMs);
    const latest = await client.getBlockNumber();
    while (lastSeen < latest) {
      lastSeen++;
      yield lastSeen;
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
