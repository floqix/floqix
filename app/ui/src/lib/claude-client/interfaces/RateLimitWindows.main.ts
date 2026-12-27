import type { RateLimitWindow } from './RateLimitWindow.main.ts';

// Each window of the usage limit, by its name, as claude's report of the limit has them
// (unifiedWindows in RateLimitInfo).
export interface RateLimitWindows {
  [window: string]: RateLimitWindow;
}
