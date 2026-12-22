// One of the made-up account's usage limits at a moment of its week (see UsageStory):
// its name, as Claude Code's own messages give it ("5-hour limit"), the short form its
// figure takes beside another's ("5h"), and what a sentence calls it ("weekly limit");
// how much of it is used and how much of its window has passed, in percent; when it
// resets, as a clock time ("3:45 PM" or "Fri 8:00 AM") and as the time left ("2h 10m");
// and whether Claude Code warns that it's near (nearing) or says it's reached.
export interface PlanLimit {
  name: string;
  short: string;
  called: string;
  used: number;
  passed: number;
  resets: string;
  resetsIn: string;
  state: 'normal' | 'nearing' | 'reached';
}
