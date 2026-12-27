import { CustomizationTab } from './customizationTab';

// MCP servers, the MCP servers Claude has in every session.
export class McpServersTab extends CustomizationTab {
  readonly value = 'servers';
  readonly line = 'MCP servers Claude has in every session, from your Claude Code settings and your claude.ai account.';
  readonly searchLabel = 'Search MCP servers';
}
