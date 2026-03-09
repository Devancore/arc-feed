import type { Address, Hash } from "viem";

export type TransferDirection = "in" | "out";

export interface NativeTransfer {
  kind: "native";
  blockNumber: bigint;
  txHash: Hash;
  from: Address;
  to: Address;
  wallet: Address;
  direction: TransferDirection;
  value: bigint;
  timestamp: bigint;
}

export interface ERC20Transfer {
  kind: "erc20";
  blockNumber: bigint;
  txHash: Hash;
  from: Address;
  to: Address;
  wallet: Address;
  direction: TransferDirection;
  token: Address;
  value: bigint;
  logIndex: number;
  timestamp: bigint;
}

export type Transfer = NativeTransfer | ERC20Transfer;

export interface ParsedBlock {
  blockNumber: bigint;
  timestamp: bigint;
  transfers: Transfer[];
}
