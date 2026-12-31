import type { ClaudeMcpServer } from '../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import type { OneOffProblem } from '../../../../lib/interfaces/OneOffProblem.main.ts';

// What came of asking claude which MCP servers it has (see ReportedMcpServers.read): the servers
// claude named, each as it reported it, once it had finished connecting (settled), or as
// they were when it ended or ran out of time; or, when it named none by then, none, and why
// (problem, see OneOffProblem), left out when it answered.
export interface McpStatusAnswer {
  servers: ClaudeMcpServer[];
  settled: boolean;
  problem?: OneOffProblem;
}
