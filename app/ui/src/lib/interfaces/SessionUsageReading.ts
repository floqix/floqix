import type { SessionResourceUsage } from './SessionResourceUsage.ts';

// What measuring a session's CPU and memory usage found: its usage as of now (usage, see
// SessionResourceUsage), left out when the system's processes couldn't be read.
export interface SessionUsageReading {
  usage?: SessionResourceUsage;
}
