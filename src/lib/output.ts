import { formatUnits } from "viem";
import type { Transfer, ParsedBlock } from "../parsers/types.js";

export interface NativeCurrency {
  symbol: string;
  decimals: number;
}

// ANSI colors
const RESET = "\x1b[0m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const CYAN = "\x1b[36m";
const YELLOW = "\x1b[33m";
const MAGENTA = "\x1b[35m";

function shortenAddress(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function shortenHash(hash: string): string {
  return `${hash.slice(0, 10)}...${hash.slice(-4)}`;
}

export function emitBlock(parsed: ParsedBlock, nativeCurrency: NativeCurrency): void {
  if (parsed.transfers.length === 0) return;

  const ts = new Date(Number(parsed.timestamp) * 1000).toISOString();

  console.log("");
  console.log(`${DIM}───────────────────────────────────────────────────────────────${RESET}`);
  console.log(
    `${DIM}${ts}${RESET}  ${BOLD}Block #${parsed.blockNumber}${RESET}  ${DIM}(${parsed.transfers.length} transfer${parsed.transfers.length > 1 ? "s" : ""})${RESET}`,
  );
  console.log(`${DIM}───────────────────────────────────────────────────────────────${RESET}`);

  for (const t of parsed.transfers) {
    console.log(formatTransfer(t, nativeCurrency));
  }
}

function formatTransfer(t: Transfer, nativeCurrency: NativeCurrency): string {
  const dirColor = t.direction === "in" ? GREEN : RED;
  const dirLabel = t.direction === "in" ? "  IN " : " OUT ";
  const dirArrow = t.direction === "in" ? "<--" : "-->";

  const kindLabel = t.kind === "native" ? `${YELLOW}NATIVE${RESET}` : `${MAGENTA}ERC20${RESET}`;

  const value =
    t.kind === "native"
      ? `${BOLD}${formatUnits(t.value, nativeCurrency.decimals)} ${nativeCurrency.symbol}${RESET}`
      : `${BOLD}${t.value.toString()}${RESET} ${DIM}(${shortenAddress(t.token)})${RESET}`;

  const from = shortenAddress(t.from);
  const to = shortenAddress(t.to);
  const wallet = shortenAddress(t.wallet);
  const tx = shortenHash(t.txHash);

  const lines = [
    `  ${dirColor}${BOLD}${dirLabel}${RESET} ${kindLabel}  ${value}`,
    `       ${DIM}${from}${RESET} ${dirColor}${dirArrow}${RESET} ${DIM}${to}${RESET}`,
    `       ${DIM}wallet:${RESET}${CYAN}${wallet}${RESET}  ${DIM}tx:${tx}${RESET}${t.kind === "erc20" ? `  ${DIM}log:${t.logIndex}${RESET}` : ""}`,
  ];

  return lines.join("\n");
}
