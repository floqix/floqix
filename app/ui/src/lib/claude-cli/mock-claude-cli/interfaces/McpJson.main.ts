import type { McpServerConfigs } from './McpServerConfigs.main.ts';

// What a project's .mcp.json holds, as the mock claude reads it (see MockProject): its MCP
// servers' configs, by their names.
export interface McpJson {
  mcpServers?: McpServerConfigs;
}
