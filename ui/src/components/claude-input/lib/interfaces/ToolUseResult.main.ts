// The details claude reports beside a write's result (its tool_use_result), with the
// fields claudeSteps.main.ts reads: the change as diff hunks (structuredPatch), or for a
// file it created, its content; the file's path; and type, 'create' for a new file.
export interface ToolUseResult {
  structuredPatch?: { oldStart: number; oldLines: number; newStart: number; newLines: number; lines?: string[] }[];
  content?: string;
  filePath?: string;
  type?: string;
  // An agent call's: what its subagent used in all, and how it ended (status).
  totalTokens?: number;
  totalToolUseCount?: number;
  status?: string;
  // A command's that runs in the background: its task's ID.
  backgroundTaskId?: string;
}
