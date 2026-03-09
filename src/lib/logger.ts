export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

const LEVEL_LABELS: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: "DEBUG",
  [LogLevel.INFO]: "INFO",
  [LogLevel.WARN]: "WARN",
  [LogLevel.ERROR]: "ERROR",
};

let currentLevel: LogLevel = LogLevel.INFO;

export function setLogLevel(level: LogLevel): void {
  currentLevel = level;
}

function log(level: LogLevel, message: string, data?: Record<string, unknown>): void {
  if (level < currentLevel) return;

  const ts = new Date().toISOString();
  const label = LEVEL_LABELS[level];
  const suffix = data ? ` | ${JSON.stringify(data)}` : "";

  const out = `[${ts}] ${label} ${message}${suffix}`;

  if (level >= LogLevel.ERROR) {
    console.error(out);
  } else {
    console.log(out);
  }
}

export const logger = {
  debug: (msg: string, data?: Record<string, unknown>) => log(LogLevel.DEBUG, msg, data),
  info: (msg: string, data?: Record<string, unknown>) => log(LogLevel.INFO, msg, data),
  warn: (msg: string, data?: Record<string, unknown>) => log(LogLevel.WARN, msg, data),
  error: (msg: string, data?: Record<string, unknown>) => log(LogLevel.ERROR, msg, data),
};
