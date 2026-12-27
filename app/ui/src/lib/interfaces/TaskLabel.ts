import type { Numbered } from './Numbered.ts';

// What names a task: its ID (see Numbered), which it shows as T-12, and its name. Code that
// needs only these, such as a test's saved sessions given a task, takes this rather than a
// whole Task.
export interface TaskLabel extends Numbered {
  name: string;
}
