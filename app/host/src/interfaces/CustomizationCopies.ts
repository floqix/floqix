import type { FolderCopy } from './FolderCopy.ts';
import type { McpServerCopy } from './McpServerCopy.ts';

// Copies of skills, plugins and MCP servers, for a project's .floqix folder (see
// FloqixFolder), or none of a kind.
export interface CustomizationCopies {
  skills: FolderCopy[];
  plugins: FolderCopy[];
  mcpServers: McpServerCopy[];
}
