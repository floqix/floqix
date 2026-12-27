// Where an MCP server comes from, which says where Claude has it, as the Skills page reads
// an McpServer's scope (see McpServer): Claude Code's user, local or project scope
// (UserMcpServerScope, LocalMcpServerScope, ProjectMcpServerScope); your claude.ai
// account, as a connector (ClaudeAiMcpServerScope); a plugin (PluginMcpServerScope); your
// organization's managed settings (ManagedMcpServerScope); somewhere else
// (OtherMcpServerScope); or the app itself (SystemMcpServerScope). McpServerScopes turns a
// scope's text into its value.
export abstract class McpServerScope {
  // The scope as an McpServer's scope has it, such as claude.ai.
  abstract readonly text: string;

  // Where Claude has a server from here, as its details say it.
  abstract readonly whereClaudeHasIt: string;

  // What follows from removing a server from here that isn't in Claude Code's settings,
  // which they then block (blocked, what blocking it does): that, and where it stays, for
  // one that stays somewhere.
  removalOutcome(blocked: string) {
    return blocked;
  }
}
