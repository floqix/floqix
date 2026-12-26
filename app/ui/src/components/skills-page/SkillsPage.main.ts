// Runs in the main process (see the top of main.ts): what the Skills page beside it
// (SkillsPage.tsx) asks for through window.skills (see preload.ts): the list of skills,
// kept in the app's data folder, each read from its folder; the skills that come with
// the app, its system skills; the system's folder picker; searching a folder for skills
// (see src/lib/skill-folders/skillFolders.main.ts); showing a skill in the system's file
// manager; and, for its MCP servers tab, the MCP servers Claude has, which claude says,
// those that come with the app, its system MCP servers, and those removed there that
// Claude Code's settings now block, with removing one and putting one back (see
// McpServerRemoval); and, for its Plugins tab, the plugins installed in Claude Code, with
// enabling, disabling and uninstalling one (see ClaudePlugins). The + menu under a chat's
// text box asks for the list of skills too, to install skills from it in the chat's
// session (see SkillList). The skills in each
// project's .claude/skills, which the page lists beside yours, are read where the project
// is (see ProjectSkillsReader).
import path from 'node:path';
import { app, shell } from 'electron';
import type { Project, SessionSkill, Skill } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { AppPlugin } from '../../lib/appPlugin.main.ts';
import { FolderPicker } from '../../lib/folderPicker.main.ts';
import { SkillFolders } from '../../lib/skill-folders/skillFolders.main.ts';
import { HostConnections } from '../../lib/host-connections/hostConnections.main.ts';
import { SkillFinder } from './lib/skill-finder/skillFinder.main.ts';
import type { ClaudeMcp } from './lib/claude-mcp/claudeMcp.main.ts';
import { MockClaudeMcp } from './lib/claude-mcp/mockClaudeMcp.main.ts';
import { RealClaudeMcp } from './lib/claude-mcp/real-claude-mcp/realClaudeMcp.main.ts';
import { ProjectSkillsReader } from './lib/projectSkillsReader.main.ts';
import type { ClaudePlugins } from './lib/claude-plugins/claudePlugins.main.ts';
import { MockClaudePlugins } from './lib/claude-plugins/mockClaudePlugins.main.ts';
import { RealClaudePlugins } from './lib/claude-plugins/real-claude-plugins/realClaudePlugins.main.ts';
import { SavedSkills } from './lib/savedSkills.main.ts';
import { SystemMcpServers } from './lib/systemMcpServers.main.ts';

// What the Skills page calls where a system skill is, under its name in its details.
const SYSTEM_PLACE = 'Comes with Floqix';

// An app started with --hidden (see main.ts) shows neither the folder picker nor the file
// manager, as either would come up on the screen: it only logs them. Its folder picker
// answers with the folder given as --pick-folder=<folder>, so a check can add skills, or
// with none.
const HIDDEN = app.commandLine.hasSwitch('hidden');
const PICKED = app.commandLine.getSwitchValue('pick-folder');

// --mock-claude has the app work with a mock claude, which calls no model (see
// TabClaude in claude-input's lib/tab-claude/tabClaude.main.ts), and which has MCP
// servers and plugins of its own (see MockClaudeMcp and MockClaudePlugins), so the MCP
// servers and Plugins tabs can be tried and checked at no cost, and their servers removed
// and put back, and plugins enabled, disabled and uninstalled, without touching Claude
// Code's settings.
const MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');
const CLAUDE_MCP: ClaudeMcp = MOCK_CLAUDE ? new MockClaudeMcp() : new RealClaudeMcp();
const CLAUDE_PLUGINS: ClaudePlugins = MOCK_CLAUDE ? new MockClaudePlugins() : new RealClaudePlugins();

Bridge.handle('skills:load', () => {
  const personal = SkillFolders.personalSkillsFolder();
  return Promise.all(SavedSkills.folders().map((folder) => SkillFolders.readSkill(folder, personal)));
});

// The skills that come with the app, in its own plugin (see AppPlugin), which Claude has
// in every session: its system skills, A to Z, each read from its folder. They're never
// in the list, so they can't be removed from it.
Bridge.handle('skills:load-system-skills', async () => {
  const personal = SkillFolders.personalSkillsFolder();
  const folders = AppPlugin.skillFolders(AppPlugin.folder(app.getAppPath()));
  const skills = await Promise.all(folders.map((folder) => SkillFolders.readSkill(folder, personal)));
  return skills.map((skill): Skill => ({ ...skill, scope: 'system', place: SYSTEM_PLACE }));
});

// The skills in the list whose folders are still there, as the + menu lists them for a
// chat whose session works in folder: claude starts there, or, for a chat with no
// project, where the app started, as claude then does (see TabClaude in claude-input's
// lib/tab-claude/tabClaude.main.ts). Each says why Claude loads it there anyway, if it
// does, which it never does on a host (onHost), as the skills are on the local machine.
Bridge.handle('skills:for-session', async (_event, folder, onHost) => {
  const personal = SkillFolders.personalSkillsFolder();
  const sessionFolder = SavedSkills.isFolder(folder) ? folder : process.cwd();
  const skills = await Promise.all(SavedSkills.folders().map((each) => SkillFolders.readSkill(each, personal)));
  return skills
    .filter((skill) => !skill.missing)
    .map(({ path: skillPath, name, description }): SessionSkill => {
      const always = onHost === true ? undefined : SkillFolders.alwaysOnIn(skillPath, sessionFolder, personal);
      return always ? { path: skillPath, name, description, always } : { path: skillPath, name, description };
    });
});

// The skills in the .claude/skills of each project the page sends, its own projects, read
// on the host each is on, or here (see ProjectSkillsReader). Those whose folder or ID
// isn't as a project's are left out, as they came from the page.
Bridge.handle('skills:load-project-skills', (_event, projects) => {
  if (!Array.isArray(projects)) return [];
  const valid = projects.filter(
    (project: Project) =>
      Number.isSafeInteger(project?.id) && typeof project.name === 'string' && typeof project.path === 'string' && (project.hostId === undefined || Number.isSafeInteger(project.hostId)),
  );
  return ProjectSkillsReader.read(valid, (hostId) => HostConnections.of(hostId));
});

Bridge.handle('skills:save', (_event, paths) => {
  if (!Array.isArray(paths)) return;
  SavedSkills.save(paths);
});

// Opens the system's folder picker over the window that asked, and resolves with the
// folder picked, or null.
Bridge.handle('skills:choose-folder', (event) => {
  if (HIDDEN) {
    console.log(`Hidden, so not showing the folder picker; picking ${PICKED || 'nothing'}`);
    return PICKED || null;
  }
  return FolderPicker.pick(event.sender, 'Choose a folder to search for skills');
});

Bridge.handle('skills:search', (_event, folder) => {
  if (!SavedSkills.isFolder(folder)) return { name: '', skills: [], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: false };
  return SkillFinder.search(path.resolve(folder), SkillFolders.personalSkillsFolder());
});

// Asks claude which MCP servers Claude has in every session, and how each is, as the
// page opens (see ClaudeMcp).
Bridge.handle('skills:check-mcp-servers', () => CLAUDE_MCP.check());

// The MCP servers that come with the app, its system MCP servers, which every chat's
// claude starts with (see SystemMcpServers).
Bridge.handle('skills:load-system-mcp-servers', () => SystemMcpServers.list());

// The MCP servers removed on the page that your Claude Code settings now block, which
// claude no longer says it has, A to Z.
Bridge.handle('skills:load-removed-mcp-servers', () => CLAUDE_MCP.removed());

// Removes the MCP server the page sends from Claude Code, for every session (see
// McpServerRemoval). It's one the page was given; its name is still checked, as it goes
// to claude or into your settings.
Bridge.handle('skills:remove-mcp-server', (_event, server) => {
  if (typeof server?.name !== 'string' || server.name === '') return { problem: "Floqix couldn't tell which MCP server to remove." };
  return CLAUDE_MCP.remove(server);
});

// Has Claude Code load the removed MCP server the page names again.
Bridge.handle('skills:put-back-mcp-server', (_event, name) => {
  if (typeof name !== 'string' || name === '') return { problem: "Floqix couldn't tell which MCP server to put back." };
  return CLAUDE_MCP.putBack(name);
});

// Asks claude which plugins are installed in Claude Code, and whether each is enabled, as
// the page opens (see ClaudePlugins).
Bridge.handle('skills:check-plugins', () => CLAUDE_PLUGINS.check());

// Has Claude Code load the plugin the page sends from now on, or no longer (enabled). It's
// one the page was given; its ID is still checked, as it goes to claude.
Bridge.handle('skills:set-plugin-enabled', (_event, plugin, enabled) => {
  if (typeof plugin?.id !== 'string' || plugin.id === '' || typeof enabled !== 'boolean') return { problem: "Floqix couldn't tell which plugin to change." };
  return CLAUDE_PLUGINS.setEnabled(plugin, enabled);
});

// Uninstalls the plugin the page sends from Claude Code, for every session.
Bridge.handle('skills:uninstall-plugin', (_event, plugin) => {
  if (typeof plugin?.id !== 'string' || plugin.id === '') return { problem: "Floqix couldn't tell which plugin to uninstall." };
  return CLAUDE_PLUGINS.uninstall(plugin);
});

// Shows the skill's SKILL.md picked out in its folder, which is the system's file
// manager's way to show a file.
Bridge.handle('skills:show-in-folder', (_event, folder) => {
  if (!SavedSkills.isFolder(folder)) return;
  const file = path.join(folder, 'SKILL.md');
  if (HIDDEN) console.log(`Hidden, so not showing ${file}`);
  else shell.showItemInFolder(file);
});
