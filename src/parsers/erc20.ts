import type { Address } from "viem";
import type { ERC20Transfer } from "./types.js";

export function parseERC20Transfers(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  logs: readonly any[],
  wallets: Set<string>,
  blockTimestamp: bigint,
): ERC20Transfer[] {
  const transfers: ERC20Transfer[] = [];

  for (const log of logs) {
    const { from, to, value } = log.args;
    if (!from || !to || value === undefined) continue;
    if (log.blockNumber === null || log.transactionHash === null || log.logIndex === null) continue;

    const fromLower = (from as string).toLowerCase();
    const toLower = (to as string).toLowerCase();

    const isFromWallet = wallets.has(fromLower);
    const isToWallet = wallets.has(toLower);

    if (!isFromWallet && !isToWallet) continue;

    // If both from and to are tracked wallets, emit two transfers
    if (isToWallet) {
      transfers.push({
        kind: "erc20",
        blockNumber: log.blockNumber,
        txHash: log.transactionHash,
        from: from as Address,
        to: to as Address,
        wallet: to as Address,
        direction: "in",
        token: log.address as Address,
        value,
        logIndex: log.logIndex,
        timestamp: blockTimestamp,
      });
    }

    if (isFromWallet) {
      transfers.push({
        kind: "erc20",
        blockNumber: log.blockNumber,
        txHash: log.transactionHash,
        from: from as Address,
        to: to as Address,
        wallet: from as Address,
        direction: "out",
        token: log.address as Address,
        value,
        logIndex: log.logIndex,
        timestamp: blockTimestamp,
      });
    }
  }

  return transfers;
}
