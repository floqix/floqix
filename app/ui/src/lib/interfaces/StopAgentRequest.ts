// A subagent of the run with the ID runId to stop, by its task's ID (taskId, see
// AgentDetails).
export interface StopAgentRequest {
  runId: string;
  taskId: string;
}
