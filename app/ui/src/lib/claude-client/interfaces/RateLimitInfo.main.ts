import type { RateLimitWindow } from './RateLimitWindow.main.ts';
import type { RateLimitWindows } from './RateLimitWindows.main.ts';

// claude's report of the usage limit (its rate_limit_info): each window by name
// (unifiedWindows), or the one it's about, as a reading of its own. Its status is the
// window's it names (rateLimitType). Once that window's limit is reached ('rejected'),
// usage credits may pay for what's used past it: claude says so with isUsingOverage, or
// with overageStatus 'allowed' or 'allowed_warning'.
export interface RateLimitInfo extends RateLimitWindow {
  unifiedWindows?: RateLimitWindows;
  isUsingOverage?: boolean;
  overageStatus?: string;
}
