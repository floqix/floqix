// A plugin as claude plugin list --json names it, of which the Skills page reads these
// fields (see InstalledPlugins): its ID, such as code-review@claude-plugins-official; its
// version, which is unknown for one built into Claude Code; which settings install it
// (scope); whether Claude Code loads it (enabled); the folder it's installed in
// (installPath), which one built in has none of; for one built in, its name (displayName)
// and what it's for (summary); its MCP servers, by name, when it has any; and lock, which
// your organization sets to keep it as it is. Each is checked before use, as it comes
// from claude.
export interface ClaudePluginEntry {
  id?: unknown;
  version?: unknown;
  scope?: unknown;
  enabled?: unknown;
  installPath?: unknown;
  displayName?: unknown;
  summary?: unknown;
  mcpServers?: unknown;
  lock?: unknown;
}
