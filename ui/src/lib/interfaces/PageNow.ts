// The page as it is now (see PagePerformance.pageNow): how many elements it has, those of
// the chats that are hidden included; how many animations are running on it; and its
// JavaScript's memory, used and set aside, in bytes, as Chromium tells it, or undefined.
export interface PageNow {
  elements: number;
  animations: number;
  heapUsed: number | undefined;
  heapTotal: number | undefined;
}
