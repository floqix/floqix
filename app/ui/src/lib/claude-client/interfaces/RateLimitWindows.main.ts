import type { RateLimitWindow } from './RateLimitWindow.main.ts';

// Each window of the usage limit, by its name, as claude reports them (see RateLimitInfo).
export interface RateLimitWindows {
  [window: string]: RateLimitWindow;
}
