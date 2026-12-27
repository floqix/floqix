// A task as you or Claude write it: its name, and what Claude is to do (description).
// Code that reads only these, such as the Tasks page's search, takes this rather than a
// whole Task. ClaudeTaskDraft adds the project it's for.
export interface WrittenTask {
  name: string;
  description: string;
}
