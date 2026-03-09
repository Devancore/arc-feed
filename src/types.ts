export interface AppConfig {
  rpcUrl: string;
  wsUrl?: string;
  pollingIntervalMs: number;
  startBlock?: bigint;
}
