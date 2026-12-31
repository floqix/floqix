// An MCP server as claude reports it in its answer to mcp_status, which the Skills page (see
// ListedMcpServers in listedMcpServers.main.ts) and a task's page (see CustomizationReplies in
// customizationReplies.main.ts) read: its name; its state (status), such as connected,
// needs-auth or failed, with why it failed (error); where it comes from (scope), such as
// user or claudeai; how claude reaches it (config): what kind of server it is (type), such
// as stdio, http or claudeai-proxy, with the command it starts and its arguments, or its
// URL (url); and its tools, each with its name. Each field is checked before use, as claude
// wrote it.
export interface ClaudeMcpServer {
  name?: unknown;
  status?: unknown;
  error?: unknown;
  scope?: unknown;
  config?: { type?: unknown; command?: unknown; args?: unknown; url?: unknown };
  tools?: unknown;
}
