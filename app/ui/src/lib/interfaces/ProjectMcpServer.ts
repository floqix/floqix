// An MCP server that a project gives Claude in its sessions (see ProjectCustomizations): its
// name, which for a plugin's starts with the plugin's, such as chart-tools:charts, as its
// skills' names do; and what it runs (runs), the command Claude Code starts, or the URL it
// reaches, or '' when claude says neither.
export interface ProjectMcpServer {
  name: string;
  runs: string;
}
