import type { PermissionResult } from '../../../../../lib/claude-client/interfaces/PermissionResult.main.ts';

// A claude that takes your answers to its requests to use a tool (see ClaudeClient): what
// the requests that wait on you (see PendingPermissions) need of it, which a test can give
// without a claude that runs.
export interface PermissionAnsweringClaude {
  // Gives claude the answer (result) to its request with the ID requestId to use a tool.
  answerPermission(requestId: string, result: PermissionResult): void;
}
