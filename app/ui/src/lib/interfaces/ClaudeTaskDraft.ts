import type { WrittenTask } from './WrittenTask.ts';

// A task as Claude writes it with the app's create_task tool (see CreateTaskTool in
// src/lib/app-mcp-server/), before it's one: its name and what Claude is to do (see
// WrittenTask), and the project it's for, by its ID (projectId), left out for none. The task
// you write on the New task page has images too (see TaskDraft).
export interface ClaudeTaskDraft extends WrittenTask {
  projectId?: number;
}
