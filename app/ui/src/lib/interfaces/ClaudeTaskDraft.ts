// A task as Claude writes it with the app's create_task tool (see CreateTaskTool in
// src/lib/app-mcp-server/), before it's one: its name, what Claude is to do (description),
// and the project it's for, by its ID (projectId), left out for none. The task you write on
// the New task page has images too (see TaskDraft).
export interface ClaudeTaskDraft {
  name: string;
  description: string;
  projectId?: number;
}
