// What a Claude Code plugin gives Claude that has a name, each by name, A to Z: its skills,
// its slash commands, its subagents and its MCP servers (see PluginContents, which adds
// whether it has hooks). The Skills page lists each kind in the plugin's details.
export interface PluginNamedContents {
  skills: string[];
  commands: string[];
  agents: string[];
  mcpServers: string[];
}
