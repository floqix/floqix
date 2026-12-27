import type { Screenshot } from './Screenshot.ts';

// The screenshots a test takes, each by the name of its reference screenshot (see
// Screenshots.check).
export interface ScreenshotsByName {
  [name: string]: Screenshot;
}
