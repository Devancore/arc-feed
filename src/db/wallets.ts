import { prisma } from "./client.js";

export async function loadWallets(): Promise<Set<string>> {
  const wallets = await prisma.wallet.findMany({ select: { address: true } });
  return new Set(wallets.map((w) => w.address.toLowerCase()));
}
