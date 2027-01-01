// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the name that Claude gives a task, as it creates one or changes one (see
// CreateTaskTool and UpdateTaskTool).
import { TaskFields } from '../task-fields/taskFields.ts';

export class TaskName {
  // The argument that gives it, name, as each tool's inputSchema has it.
  static readonly ARGUMENT = { type: 'string', description: `What there is to do, on one line of at most ${TaskFields.MAX_NAME} characters.` };

  // The name, on one line, as the Tasks page has it.
  readonly value: string;

  // The name as Claude wrote it (given).
  constructor(given: string) {
    this.value = given.trim().replace(/\s+/g, ' ');
  }

  // What's wrong with it, as Claude is told, or undefined when it's one that a task takes.
  problem() {
    if (!this.value) return 'name must say what there is to do.';
    if (this.value.length > TaskFields.MAX_NAME) {
      return `name must be at most ${TaskFields.MAX_NAME} characters, and it's ${this.value.length}. The rest can go in description.`;
    }
    return undefined;
  }
}
