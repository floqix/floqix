// An MCP server in the review's demos, made up for them (see DemoCatalog): its name, as
// Claude Code names it; what it does (description), as the server says; where it comes
// from (scope), and what the page calls that (place): Personal, a project's name,
// claude.ai, or Comes with Floqix for a system MCP server; how it runs (transport) and
// what it runs (runs): the command Claude Code starts, the address it reaches, or how the
// app answers it; whether Claude Code connects to it (status), and why not (problem); and
// its tools, each with what it does.
export interface DemoMcpServer {
  name: string;
  description: string;
  scope: 'personal' | 'project' | 'account' | 'system';
  place: string;
  transport: 'stdio' | 'http' | 'account' | 'app';
  runs: string;
  status: 'connected' | 'needs-sign-in' | 'failed';
  problem?: string;
  tools: { name: string; description: string }[];
}
