// The answer to claude's request to use a tool (see ClaudeClient.answerPermission), by what
// it does (behavior): the call goes ahead (AllowPermissionResult), or it doesn't
// (DenyPermissionResult), each an interface that extends this one.
export interface PermissionResult {
  behavior: string;
}
