import { CustomizationKind } from './customizationKind';

// MCP servers, those in your own Claude Code settings.
export class McpServerKind extends CustomizationKind {
  readonly title = 'MCP servers';
  readonly one = 'MCP server';
  readonly none = "No MCP servers yet. Add one with claude mcp add in a terminal, and it'll be here to pick.";
}
