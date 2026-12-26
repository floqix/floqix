// One window of the usage limit as claude reports it: how much of it is used
// (utilization, 0 to 1), 'rejected' once it's reached, and when it starts again
// (resetsAt, in seconds).
export interface RateLimitWindow {
  utilization?: number;
  status?: string;
  resetsAt?: number;
  rateLimitType?: string;
}
