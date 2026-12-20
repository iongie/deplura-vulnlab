// V11: In-memory debug log buffer intentionally storing sensitive plaintext credentials/tokens
// while omitting security events like failed logins or role escalations.
export interface DebugLogEntry {
  timestamp: string;
  event: string;
  details: Record<string, unknown>;
}

const logs: DebugLogEntry[] = [];

export function addDebugLog(event: string, details: Record<string, unknown>): void {
  logs.unshift({
    timestamp: new Date().toISOString(),
    event,
    details,
  });
  if (logs.length > 50) {
    logs.pop();
  }
}

export function getDebugLogs(): DebugLogEntry[] {
  return logs;
}
