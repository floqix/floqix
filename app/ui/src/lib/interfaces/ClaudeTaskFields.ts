import type { ClaudeTaskDraft } from './ClaudeTaskDraft.ts';

// What Claude may change of a task with the app's update_task tool, besides its status (see
// UpdateTaskTool in src/lib/app-mcp-server/): what it writes of a new one (see
// ClaudeTaskDraft), and its priority, as Task has it.
export interface ClaudeTaskFields extends ClaudeTaskDraft {
  priority?: string;
}
