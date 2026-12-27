import type { WrittenTask } from './WrittenTask.ts';

// A task as Claude writes it with create_task (see CreateTaskTool in app-mcp-server/), before
// it is one: its name, what Claude is to do (description), and the project it's for, by its
// ID (projectId), or null for none. It has no images, as the tool takes none: those are
// only in a TaskDraft, which you write on the New task page.
export interface ClaudeTaskDraft extends WrittenTask {
  projectId: number | null;
}
