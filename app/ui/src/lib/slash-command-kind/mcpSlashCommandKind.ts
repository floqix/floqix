import { SlashCommandKind } from '@/lib/slash-command-kind/slashCommandKind';

// A slash command that is an MCP server's prompt.
export class McpSlashCommandKind extends SlashCommandKind {
  readonly text = 'mcp';
  readonly label = 'MCP';
}
