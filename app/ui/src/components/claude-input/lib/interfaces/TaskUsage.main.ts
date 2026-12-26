// What a subagent's task has used so far, as claude reports it with 'task_progress' and
// 'task_notification': its tokens, its tool calls and how long it has run, in ms.
export interface TaskUsage {
  total_tokens?: number;
  tool_uses?: number;
  duration_ms?: number;
}
