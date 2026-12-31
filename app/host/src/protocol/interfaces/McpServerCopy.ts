import type { JsonObject } from './JsonObject.ts';

// A copy of an MCP server, for a project's .floqix folder (see FloqixFolder): its name, and its
// config, as Claude Code's settings have it, with any token in it.
export interface McpServerCopy {
  name: string;
  config: JsonObject;
}
