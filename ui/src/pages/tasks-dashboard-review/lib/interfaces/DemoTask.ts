import type { Task } from '../../../../lib/interfaces/Task.ts';

// A task as the review's demos show it: the app's task (Task), with the fields the rows
// show that tasks don't have yet, which the option picked would add: where it stands
// (status), set by hand until Claude works on tasks; how much it matters (priority); the
// day of December 2026 it was made (created); and, for the backlog, whether it's up next
// for Claude (upNext). Its key, such as T-12, comes from its number (see TaskFields).
export interface DemoTask extends Task {
  status: 'todo' | 'doing' | 'done';
  priority: 'urgent' | 'high' | 'medium' | 'low' | 'none';
  created: number;
  upNext: boolean;
}
