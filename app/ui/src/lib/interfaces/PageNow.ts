// The page as it is now (see PagePerformance.pageNow): how many DOM elements it has,
// those of the chats that are hidden included; how many animations are running on it; and
// its JavaScript's heap, used and allocated, in bytes, as Chromium tells it, left out
// when it doesn't.
export interface PageNow {
  elements: number;
  animations: number;
  heapUsed?: number;
  heapTotal?: number;
}
