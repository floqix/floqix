// Runs in the main process (see the top of main.ts): what the Skills page beside it
// (SkillsPage.tsx) asks for through window.skills (see preload.ts): the skills it lists, and
// searching a folder for more (see Skills), with the system's folder picker; for its MCP
// servers tab, the MCP servers Claude has, which claude says, those that come with the app,
// its system MCP servers, and those removed there that Claude Code's settings now block, with
// removing one and putting one back (see ClaudeMcpServers); and, for its Plugins tab, the plugins
// installed in Claude Code, with enabling, disabling and uninstalling one (see
// ClaudePlugins). The + menu under a chat's text box asks for the list of skills too, to
// install skills from it in the chat's session (see SkillList). The skills you add, and your
// MCP servers and plugins, are copied to each of your projects too, and the page asks how each
// project's copies are, and has one copied again (see FloqixFolders).
import path from 'node:path';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { DesktopProvider } from '../../lib/desktop/desktopProvider.main.ts';
import { Customizations } from '../../lib/customizations/customizations.main.ts';
import { Skills } from '../../lib/skills/skills.main.ts';
import { SkillsInSession } from './lib/skills-in-session/skillsInSession.main.ts';
import { SystemMcpServers } from '../../lib/systemMcpServers.main.ts';

// Whether something the page sent is a folder's absolute path.
function isFolder(value: unknown): value is string {
  return typeof value === 'string' && path.isAbsolute(value);
}

Bridge.handle('skills:load', () => Skills.inList());

Bridge.handle('skills:load-system-skills', () => Skills.system());

// The skills in the list, as the + menu lists them for a chat whose session works at place:
// claude starts in its folder, or, for a chat with no project, where the app started, as claude
// then does (see TabClaude in claude-input's lib/tab-claude-manager/tab-claude/tabClaude.main.ts).
Bridge.handle('skills:for-session', async (_event, { projectId, folder, hostId }) => {
  const customizations = projectId === undefined ? undefined : Customizations.folders.forClaudeIn(projectId);
  const localFolder = isFolder(folder) ? folder : process.cwd();
  return SkillsInSession.of(await Skills.inList(), { folder: hostId === undefined ? localFolder : undefined, customizations });
});

// Keeps the list as the page has it now, and copies the skills just added to each project.
Bridge.handle('skills:save', (_event, paths) => {
  if (Array.isArray(paths)) Customizations.folders.copySkills(Skills.saveList(paths));
});

// Opens the system's folder picker over the window that asked, and resolves with the
// folder picked, if any (see FolderChoice).
Bridge.handle('skills:choose-folder', (event) => DesktopProvider.get().pickFolder(event.sender, 'Choose a folder to search for skills'));

Bridge.handle('skills:search', async (_event, folder) =>
  isFolder(folder) ? Skills.search(folder) : { name: '', skills: [], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: false },
);

// Asks claude which MCP servers Claude has in every session, and how each is, as the
// page opens (see ClaudeMcpServers).
Bridge.handle('skills:check-mcp-servers', () => Customizations.mcp.check());

// The MCP servers that come with the app, its system MCP servers, which every chat's
// claude starts with (see SystemMcpServers).
Bridge.handle('skills:load-system-mcp-servers', () => SystemMcpServers.list());

// The MCP servers removed on the page that your Claude Code settings now block, which
// claude no longer says it has, A to Z.
Bridge.handle('skills:load-removed-mcp-servers', () => Customizations.mcp.removed());

// Removes the MCP server the page sends from Claude Code, for every session (see
// RealClaudeMcpServers). It's one the page was given; its name is still checked, as it goes
// to claude or into your settings.
Bridge.handle('skills:remove-mcp-server', async (_event, server) => {
  if (typeof server?.name !== 'string' || server.name === '') return { problem: "Floqix couldn't tell which MCP server to remove." };
  return Customizations.mcp.remove(server);
});

// Has Claude Code load the removed MCP server the page names again.
Bridge.handle('skills:put-back-mcp-server', async (_event, name) => {
  if (typeof name !== 'string' || name === '') return { problem: "Floqix couldn't tell which MCP server to put back." };
  return Customizations.mcp.putBack(name);
});

// Asks claude which plugins are installed in Claude Code, and whether each is enabled, as
// the page opens, and as you come back to the window (see ClaudePlugins). A plugin or an MCP
// server that's new since is copied to each project then.
Bridge.handle('skills:check-plugins', () => {
  void Customizations.folders.copyMissing();
  return Customizations.plugins.check();
});

// Has Claude Code load the plugin the page sends from now on, or no longer (enabled). It's
// one the page was given; its ID is still checked, as it goes to claude.
Bridge.handle('skills:set-plugin-enabled', async (_event, plugin, enabled) => {
  if (typeof plugin?.id !== 'string' || plugin.id === '' || typeof enabled !== 'boolean') return { problem: "Floqix couldn't tell which plugin to change." };
  return Customizations.plugins.setEnabled(plugin, enabled);
});

// Uninstalls the plugin the page sends from Claude Code, for every session.
Bridge.handle('skills:uninstall-plugin', async (_event, plugin) => {
  if (typeof plugin?.id !== 'string' || plugin.id === '') return { problem: "Floqix couldn't tell which plugin to uninstall." };
  return Customizations.plugins.uninstall(plugin);
});

// How the project the page names has the copies of what the page names (see FloqixFolders).
Bridge.handle('skills:check-copies', (_event, ids, projectId) => Customizations.folders.check(ids, projectId));

// Copies what the page names again to the project it names, in place of the copy there.
Bridge.handle('skills:resync-copy', (_event, id, projectId) => Customizations.folders.resync(id, projectId));

// Tells the page of each project that Floqix has copied to by itself.
Customizations.folders.onCopied((projectId) => Bridge.sendToAll('skills:copied', projectId));

Bridge.handle('skills:show-in-folder', (_event, folder) => {
  if (isFolder(folder)) Skills.showInFolder(folder);
});
