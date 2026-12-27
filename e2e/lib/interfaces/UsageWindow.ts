// One of the plan's usage limits, as a test has claude report it (see Turn.limits): how
// much of it is used, as a percent, and when it resets (resetsAt, a Date.now() time).
export interface UsageWindow {
  percent: number;
  resetsAt: number;
}
