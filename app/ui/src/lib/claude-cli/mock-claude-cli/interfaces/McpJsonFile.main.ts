import type { McpServerConfigs } from './McpServerConfigs.main.ts';

// A project's .mcp.json, as a mock claude reads it (see MockProject): its MCP servers'
// configs (see McpServerConfigs), when it has any.
export interface McpJsonFile {
  mcpServers?: McpServerConfigs;
}
