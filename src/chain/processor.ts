import type { PublicClient } from "viem";
import { parseAbiItem } from "viem";
import type { ParsedBlock } from "../parsers/types.js";
import { parseNativeTransfers } from "../parsers/native.js";
import { parseERC20Transfers } from "../parsers/erc20.js";

const transferEvent = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)",
);

export async function processBlock(
  client: PublicClient,
  blockNumber: bigint,
  wallets: Set<string>,
): Promise<ParsedBlock> {
  // 2 RPC calls, batched into 1 HTTP request — O(1) regardless of wallet count
  const [block, logs] = await Promise.all([
    client.getBlock({ blockNumber, includeTransactions: true }),
    client.getLogs({
      fromBlock: blockNumber,
      toBlock: blockNumber,
      event: transferEvent,
    }),
  ]);

  const nativeTransfers = parseNativeTransfers(block, wallets);
  const erc20Transfers = parseERC20Transfers(logs, wallets, block.timestamp);

  return {
    blockNumber: block.number,
    timestamp: block.timestamp,
    transfers: [...nativeTransfers, ...erc20Transfers],
  };
}
