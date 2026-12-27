import type { Task } from './Task.ts';

// What Claude may change of a task besides its status, with update_task (see UpdateTaskTool
// in app-mcp-server/): each of its name, description, priority and project that it changes,
// as it is from then on.
export interface ClaudeTaskChanges {
  name?: string;
  description?: string;
  priority?: Task['priority'];
  projectId?: number | null;
}
