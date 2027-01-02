import type { JsonObject } from './JsonObject.ts';

// An MCP server of yours, as the app sends it to a host for a claude there to start with (see
// CustomizationsToLoad): its name, and its config, as Claude Code's settings have it, with any token
// in it.
export interface McpServerCopy {
  name: string;
  config: JsonObject;
}
