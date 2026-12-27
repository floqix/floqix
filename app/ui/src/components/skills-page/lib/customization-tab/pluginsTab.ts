import { CustomizationTab } from './customizationTab';

// Plugins, the plugins installed in Claude Code.
export class PluginsTab extends CustomizationTab {
  readonly value = 'plugins';
  readonly line = 'Plugins installed in Claude Code, each bringing Claude skills, commands, subagents, hooks or MCP servers.';
  readonly searchLabel = 'Search plugins';
}
