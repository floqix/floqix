// Where an MCP server comes from, which says where Claude has it, as the Skills page reads
// an McpServer's scope (see McpServer): your own Claude Code settings
// (UserMcpServerScope); your claude.ai account, as a connector (ClaudeAiMcpServerScope); a
// plugin (PluginMcpServerScope); your organization's managed settings
// (ManagedMcpServerScope); somewhere else (OtherMcpServerScope); or the app itself
// (SystemMcpServerScope). McpServerScopes turns a scope's text into its value.
export abstract class McpServerScope {
  // The scope as an McpServer's scope has it, such as claude.ai.
  abstract readonly text: string;

  // Where Claude has a server from here, as its details say it.
  abstract readonly whereClaudeHasIt: string;

  // What the dialog asks before a server from here, named name, is removed: from Claude
  // Code, as one that isn't in your settings stays where it comes from.
  removalQuestion(name: string) {
    return `Remove ${name} from Claude Code?`;
  }

  // What follows from removing a server from here, said under the question: your settings
  // block it, unless it's in them. A scope whose servers stay somewhere says where after that.
  removalOutcome() {
    return "Your Claude Code settings will block it, so Claude won't have it in any session, in Floqix and in a terminal.";
  }
}
