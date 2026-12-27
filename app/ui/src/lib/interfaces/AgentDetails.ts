// What claude says of the subagent an agent call started, as it works (see
// claudeSteps.main.ts): its task's ID (taskId), to stop it by; its type, such as
// general-purpose; the model it works with, by name, such as "Opus 5.5"; whether it runs
// in the background; when its call started and when the subagent ended (Date.now()
// times); how many tokens it has used and tool calls it has made; its state as claude
// last said it ('working', 'finished', 'failed' or 'stopped'); and what it's doing now, in
// claude's words.
export interface AgentDetails {
  taskId?: string;
  type?: string;
  model?: string;
  background?: boolean;
  startedAt: number;
  endedAt?: number;
  tokens?: number;
  toolUses?: number;
  state?: string;
  activity?: string;
}
