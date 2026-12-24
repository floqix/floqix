import type { Project, Task } from '../../../lib/bridge.ts';

// What an option's row in a demo's table is given: its task, the projects it can be for,
// whether it's selected, and what to call as you select it, open it on its own page to
// edit it (onOpen), change a field in its cell, or delete it.
export interface OptionRowProps {
  task: Task;
  projects: Project[];
  selected: boolean;
  onSelect: (selected: boolean) => void;
  onOpen: () => void;
  onChange: (changes: Partial<Omit<Task, 'id'>>) => void;
  onDelete: () => void;
}
