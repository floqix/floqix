import { CustomizationTab } from './customizationTab';

// MCP servers, those that Claude Code has wherever it works, rather than in one project.
export class McpServersTab extends CustomizationTab {
  readonly value = 'servers';
  readonly line = 'MCP servers from your Claude Code settings and your claude.ai account.';
  readonly searchLabel = 'Search MCP servers';
}
