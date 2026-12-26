import type { ProjectMcpServer } from './ProjectMcpServer.ts';
import type { ProjectPlugin } from './ProjectPlugin.ts';
import type { SlashCommand } from './SlashCommand.ts';

// What a project gives Claude in its sessions, on top of what Claude has in every one, as a
// task's page shows it for the project the task is in (see ProjectField in
// src/components/task-editor/): the skills in its .claude/skills, its MCP servers, from its
// .mcp.json, and the plugins that its .claude/settings.json enables, with those that you've
// added to it for yourself alone, and with each plugin's own skills and MCP servers. Each
// list goes by name, A to Z.
export interface ProjectCustomizations {
  skills: SlashCommand[];
  mcpServers: ProjectMcpServer[];
  plugins: ProjectPlugin[];
}
