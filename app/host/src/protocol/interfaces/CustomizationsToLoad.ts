import type { CopyVersion } from './CopyVersion.ts';
import type { McpServerCopy } from './McpServerCopy.ts';

// The skills, plugins and MCP servers of yours that a claude on a host is to start with, as those that
// are on in its project are (see Processes.start): the skills and the plugins by the versions that the
// host has copies of (see CopiesFolder), and the MCP servers with their config. The project's folder, an
// absolute path, says what claude has there by itself, which comes first (see OwnCustomizations).
export interface CustomizationsToLoad {
  folder: string;
  skills: CopyVersion[];
  plugins: CopyVersion[];
  mcpServers: McpServerCopy[];
}
