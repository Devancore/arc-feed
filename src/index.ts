import "dotenv/config";
import { loadConfig } from "./config.js";
import { createClient, chain } from "./chain/client.js";
import { prisma } from "./db/client.js";
import { loadWallets } from "./db/wallets.js";
import { watchBlocks } from "./chain/watcher.js";
import { processBlock } from "./chain/processor.js";
import { emitBlock } from "./lib/output.js";
import { logger, setLogLevel, LogLevel } from "./lib/logger.js";

const HEARTBEAT_INTERVAL = Number(process.env.HEARTBEAT_INTERVAL ?? "50");

async function main() {
  const config = loadConfig();
  const client = createClient(config);
  const nativeCurrency = chain.nativeCurrency;

  const envLevel = process.env.LOG_LEVEL?.toUpperCase();
  if (envLevel === "DEBUG") setLogLevel(LogLevel.DEBUG);

  const wallets = await loadWallets();
  if (wallets.size === 0) {
    logger.error("No wallets found in database. Add wallets via Prisma Studio: npx prisma studio");
    process.exit(1);
  }

  logger.info("Starting Arc parser", {
    wallets: wallets.size,
    chain: chain.name,
    rpc: config.rpcUrl,
  });

  let heartbeatCount = 0;
  let heartbeatTotalMs = 0;
  let heartbeatTransfers = 0;
  let heartbeatErrors = 0;
  let heartbeatStartBlock = 0n;

  for await (const blockNumber of watchBlocks(client, config)) {
    if (heartbeatCount === 0) heartbeatStartBlock = blockNumber;

    const start = performance.now();
    try {
      const parsed = await processBlock(client, blockNumber, wallets);
      const ms = performance.now() - start;

      heartbeatCount++;
      heartbeatTotalMs += ms;
      heartbeatTransfers += parsed.transfers.length;

      if (parsed.transfers.length > 0) {
        logger.info(`Block #${blockNumber}`, {
          ms: Number(ms.toFixed(0)),
          native: parsed.transfers.filter((t) => t.kind === "native").length,
          erc20: parsed.transfers.filter((t) => t.kind === "erc20").length,
        });
        emitBlock(parsed, nativeCurrency);
      } else {
        logger.debug(`Block #${blockNumber}`, { ms: Number(ms.toFixed(0)), transfers: 0 });
      }
    } catch (err) {
      const ms = performance.now() - start;
      heartbeatCount++;
      heartbeatTotalMs += ms;
      heartbeatErrors++;

      logger.error(`Block #${blockNumber} failed`, {
        ms: Number(ms.toFixed(0)),
        error: err instanceof Error ? err.message : String(err),
      });
    }

    // Periodic heartbeat every N blocks
    if (heartbeatCount >= HEARTBEAT_INTERVAL) {
      logger.info("Heartbeat", {
        blocks: `${heartbeatStartBlock}-${blockNumber}`,
        processed: heartbeatCount,
        transfers: heartbeatTransfers,
        errors: heartbeatErrors,
        avgMs: Number((heartbeatTotalMs / heartbeatCount).toFixed(0)),
      });

      heartbeatCount = 0;
      heartbeatTotalMs = 0;
      heartbeatTransfers = 0;
      heartbeatErrors = 0;
    }
  }
}

main()
  .catch((err) => {
    logger.error("Fatal", { error: err instanceof Error ? err.message : String(err) });
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
