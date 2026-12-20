// A release of Floqix in the review's demos: its version, such as 1.3.0, the day it came
// out, as an ISO date, and a few of the changes its notes list.
export interface DemoRelease {
  version: string;
  publishedAt: string;
  changes: string[];
}
