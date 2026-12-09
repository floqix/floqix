// The Event Timing API's option for the least time an event takes to be reported, which
// TypeScript's types for the page don't have yet. 16ms, a frame, is the least it takes.
export interface EventTimingOptions extends PerformanceObserverInit {
  durationThreshold: number;
}
