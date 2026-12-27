import type { UsageWindow } from './UsageWindow.ts';

// Each of the plan's usage limits, by claude's name for its window, such as 'five_hour' or
// 'seven_day' (see Turn.limits).
export interface UsageWindows {
  [window: string]: UsageWindow;
}
