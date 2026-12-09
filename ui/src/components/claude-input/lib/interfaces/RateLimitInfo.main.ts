import type { WindowReading } from './WindowReading.main.ts';

// claude's report of the usage limit (its rate_limit_info): each window by name
// (unifiedWindows), or the one it's about, as a reading of its own.
export interface RateLimitInfo extends WindowReading {
  unifiedWindows?: Record<string, WindowReading>;
}
