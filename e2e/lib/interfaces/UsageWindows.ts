// How much of each of the plan's usage limits is used, as a mock claude reports them (see
// Turn.limits): each window by claude's name for it, such as 'five_hour' or 'seven_day', with
// how much of it is used (percent) and when it resets (resetsAt, a Date.now() time).
export interface UsageWindows {
  [window: string]: { percent: number; resetsAt: number };
}
