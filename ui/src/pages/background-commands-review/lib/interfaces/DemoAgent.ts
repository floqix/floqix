// The subagent in the demos' script (see BackgroundDemo), as a demo shows it now: its
// name, whether it still works, and how long it has worked, or worked, in ms.
export interface DemoAgent {
  name: string;
  working: boolean;
  workedMs: number;
}
