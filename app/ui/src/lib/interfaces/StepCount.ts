// How many steps there are in a chat, or in one of its turns: Claude's own (steps), and its
// subagents' (subagentSteps).
export interface StepCount {
  steps: number;
  subagentSteps: number;
}
