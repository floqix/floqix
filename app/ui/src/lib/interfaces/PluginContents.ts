// What a Claude Code plugin gives Claude, as the Skills page lists it in the plugin's
// details (see PluginFolder in
// src/components/skills-page/lib/claude-plugins/pluginFolder.main.ts), each by name, A to
// Z: its skills, its slash commands, its subagents and its MCP servers; and whether it has
// hooks, which run on Claude's events.
export interface PluginContents {
  skills: string[];
  commands: string[];
  agents: string[];
  mcpServers: string[];
  hooks: boolean;
}
