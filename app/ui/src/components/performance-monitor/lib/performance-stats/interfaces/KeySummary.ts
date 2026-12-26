// How many keys took each length of time to show (see KEY_THRESHOLDS_MS): under 50ms, 50 to
// 100, 100 to 200, and 200 or more, of keys pressed in all, of which slow (those that
// took 16ms or more, the least the browser reports) are the ones measured. The
// slowest's time in ms, and the time the middle key (median) and the slowest 5% (p95)
// took, or null where that's under 16ms.
export interface KeySummary {
  keys: number;
  counts: number[];
  slowest: number;
  median: number | null;
  p95: number | null;
}
