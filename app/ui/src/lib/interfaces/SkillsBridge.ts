import type { FolderChoice, McpCheck, McpServerChange, PluginCheck, PluginChange } from '../bridge.ts';
import type { McpServer } from './McpServer.ts';
import type { Plugin } from './Plugin.ts';
import type { SessionSkill } from './SessionSkill.ts';
import type { Skill } from './Skill.ts';
import type { SkillSearch } from './SkillSearch.ts';
import type { TaskCustomizationsLookup } from './TaskCustomizationsLookup.ts';
import type { Project } from './Project.ts';

// The skills on the Skills page, kept in the app's data folder, finding more on disk, and
// the skills in each project's .claude/skills; and the MCP servers and the plugins on its
// other tabs, which Claude Code has (see SkillsPage.main.ts).
export interface SkillsBridge {
  // The skills in the list, in the order they were added, each as its folder is now.
  load(): Promise<Skill[]>;
  // The skills that come with the app, its system skills, A to Z, each as its folder is
  // now.
  loadSystemSkills(): Promise<Skill[]>;
  // Saves the list: the skills' folders (paths), in the order they were added.
  save(paths: string[]): Promise<void>;
  // Opens the system's folder picker, and resolves with the folder picked, if any (see
  // FolderChoice).
  chooseFolder(): Promise<FolderChoice>;
  // Searches folder, and the folders in it, for skills (see SkillSearch).
  search(folder: string): Promise<SkillSearch>;
  // Opens the skill's folder (path) in the system's file manager, with its SKILL.md
  // picked out.
  showInFolder(path: string): Promise<void>;
  // The skills in the list whose folders are still there, in the order they were added,
  // as the + menu lists them for a chat whose session works in folder, or in the app's
  // own folder when the chat has none (see SessionSkill). For a session on a host (onHost),
  // none is there anyway, as Claude there loads none of the local machine's.
  forSession(onHost: boolean, folder?: string): Promise<SessionSkill[]>;
  // What Claude would have in a session that works on a task, for the task's page: the
  // skills its description can name, and the skills, MCP servers and plugins of the project
  // in folder, from a claude started there, on the host with the ID hostId, or the local
  // machine when it's left out (see TaskCustomizations). The answer has none when they can't
  // be read, as while the host is offline, or claude can't say (see TaskCustomizationsLookup).
  forTask(folder?: string, hostId?: number): Promise<TaskCustomizationsLookup>;
  // The skills in each of projects' .claude/skills, which Claude Code loads in every
  // session in the project, read on the host each is on, or the local machine (see
  // ProjectSkills in app/host/src/project-skills/). A project whose host can't be reached
  // now, or whose host server is from before it could read them, has none.
  loadProjectSkills(projects: Project[]): Promise<Skill[]>;
  // Asks claude which MCP servers Claude has in every session, and how each is, which
  // takes a few seconds, as claude connects to each (see McpCheck).
  checkMcpServers(): Promise<McpCheck>;
  // The MCP servers that come with the app, its system MCP servers, A to Z.
  loadSystemMcpServers(): Promise<McpServer[]>;
  // The MCP servers removed on the page that Claude Code's settings now block, such as
  // claude.ai connectors, A to Z.
  loadRemovedMcpServers(): Promise<McpServer[]>;
  // Removes server from Claude Code, for every session: out of its settings, for one in
  // them, or else blocked in them (see McpServerChange).
  removeMcpServer(server: McpServer): Promise<McpServerChange>;
  // Has Claude Code load a removed server again, by its name.
  putBackMcpServer(name: string): Promise<McpServerChange>;
  // Asks claude which plugins are installed on the local machine, and whether each is
  // enabled (see PluginCheck).
  checkPlugins(): Promise<PluginCheck>;
  // Has Claude Code load plugin from now on (enabled), or no longer.
  setPluginEnabled(plugin: Plugin, enabled: boolean): Promise<PluginChange>;
  // Uninstalls plugin from Claude Code, for every session.
  uninstallPlugin(plugin: Plugin): Promise<PluginChange>;
}
