// Where a chat's claude works, for what claude says there (see ClaudeModels): in folder, or
// where the app started when it's left out, on the host with the ID hostId, or the local
// machine when it's left out. A fork that works in a git worktree of its own has the folder
// it was forked from (forkedFrom), whose files the worktree started with.
export interface ChatPlace {
  folder?: string;
  hostId?: number;
  forkedFrom?: string;
}
