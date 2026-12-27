import type { McpServer } from './McpServer.ts';

// What asking claude for its MCP servers found: the servers, or why it couldn't say, in
// a sentence (problem), such as that Claude Code isn't installed. It has one or the
// other, never both.
export interface McpCheck {
  servers?: McpServer[];
  problem?: string;
}
