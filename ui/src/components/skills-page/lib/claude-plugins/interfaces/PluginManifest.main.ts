// What a plugin's manifest, .claude-plugin/plugin.json in its folder, says of it, of which
// the Skills page reads these fields (see PluginFolder): its name, what it's for
// (description), its author, as a name or as an object with one, its MCP servers, by name,
// and its hooks. Each is checked before use, as it comes from the plugin.
export interface PluginManifest {
  name?: unknown;
  description?: unknown;
  author?: unknown;
  mcpServers?: unknown;
  hooks?: unknown;
}
