import type { Address, Block } from "viem";
import type { NativeTransfer } from "./types.js";

export function parseNativeTransfers(
  block: Block<bigint, true, "safe">,
  wallets: Set<string>,
): NativeTransfer[] {
  const transfers: NativeTransfer[] = [];

  for (const tx of block.transactions) {
    if (tx.value === 0n) continue;

    const fromLower = tx.from.toLowerCase();
    const toLower = tx.to?.toLowerCase();

    const isFromWallet = wallets.has(fromLower);
    const isToWallet = toLower ? wallets.has(toLower) : false;

    if (!isFromWallet && !isToWallet) continue;
    if (!tx.to) continue; // contract creation — no meaningful transfer target

    // If both from and to are tracked wallets, emit two transfers
    if (isToWallet) {
      transfers.push({
        kind: "native",
        blockNumber: block.number,
        txHash: tx.hash,
        from: tx.from,
        to: tx.to,
        wallet: tx.to as Address,
        direction: "in",
        value: tx.value,
        timestamp: block.timestamp,
      });
    }

    if (isFromWallet) {
      transfers.push({
        kind: "native",
        blockNumber: block.number,
        txHash: tx.hash,
        from: tx.from,
        to: tx.to,
        wallet: tx.from as Address,
        direction: "out",
        value: tx.value,
        timestamp: block.timestamp,
      });
    }
  }

  return transfers;
}
