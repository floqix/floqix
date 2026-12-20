import type { RateLimitWindow } from './RateLimitWindow.main.ts';

// claude's report of the usage limit (its rate_limit_info): each window by name
// (unifiedWindows), or the one it's about, as a reading of its own.
export interface RateLimitInfo extends RateLimitWindow {
  unifiedWindows?: Record<string, RateLimitWindow>;
}
