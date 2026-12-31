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
import { app } from 'electron';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { Desktop } from '../../lib/desktop.main.ts';
import type { ClaudeMcpServers } from './lib/claude-mcp-servers/claudeMcpServers.main.ts';
import { MockClaudeMcpServers } from './lib/claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { RealClaudeMcpServers } from './lib/claude-mcp-servers/real-claude-mcp-servers/realClaudeMcpServers.main.ts';
import type { ClaudePlugins } from './lib/claude-plugins/claudePlugins.main.ts';
import { MockClaudePlugins } from './lib/claude-plugins/mockClaudePlugins.main.ts';
import { RealClaudePlugins } from './lib/claude-plugins/realClaudePlugins.main.ts';
import { FloqixFolders } from './lib/floqix-folders/floqixFolders.main.ts';
import { Skills } from './lib/skills/skills.main.ts';
import { SystemMcpServers } from './lib/systemMcpServers.main.ts';

// --mock-claude has the app work with a mock claude, which calls no model (see
// TabClaude in claude-input's lib/tab-claude-manager/tab-claude/tabClaude.main.ts), and which has MCP
// servers and plugins of its own (see MockClaudeMcpServers and MockClaudePlugins), so the MCP
// servers and Plugins tabs can be tried and checked at no cost, and their servers removed
// and put back, and plugins enabled, disabled and uninstalled, without touching Claude
// Code's settings.
const MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');
const CLAUDE_MCP_SERVERS: ClaudeMcpServers = MOCK_CLAUDE ? new MockClaudeMcpServers() : new RealClaudeMcpServers();
const CLAUDE_PLUGINS: ClaudePlugins = MOCK_CLAUDE ? new MockClaudePlugins() : new RealClaudePlugins();

// Each project's .floqix folder, from the moment the page reads its projects.
const FLOQIX_FOLDERS = new FloqixFolders(CLAUDE_PLUGINS, CLAUDE_MCP_SERVERS);

// Whether something the page sent is a folder's absolute path.
function isFolder(value: unknown): value is string {
  return typeof value === 'string' && path.isAbsolute(value);
}

Bridge.handle('skills:load', () => Skills.inList());

Bridge.handle('skills:load-system-skills', () => Skills.system());

// The skills in the list, as the + menu lists them for a chat whose session works in folder:
// claude starts there, or, for a chat with no project, where the app started, as claude then
// does (see TabClaude in claude-input's lib/tab-claude-manager/tab-claude/tabClaude.main.ts).
Bridge.handle('skills:for-session', (_event, onHost, folder) => Skills.forSession(isFolder(folder) ? folder : process.cwd(), onHost === true));

// Keeps the list as the page has it now, and copies the skills just added to each project.
Bridge.handle('skills:save', (_event, paths) => {
  if (Array.isArray(paths)) FLOQIX_FOLDERS.copySkills(Skills.saveList(paths));
});

// Opens the system's folder picker over the window that asked, and resolves with the
// folder picked, if any (see FolderChoice).
Bridge.handle('skills:choose-folder', (event) => Desktop.pickFolder(event.sender, 'Choose a folder to search for skills'));

Bridge.handle('skills:search', async (_event, folder) =>
  isFolder(folder) ? Skills.search(folder) : { name: '', skills: [], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: false },
);

// Asks claude which MCP servers Claude has in every session, and how each is, as the
// page opens (see ClaudeMcpServers).
Bridge.handle('skills:check-mcp-servers', () => CLAUDE_MCP_SERVERS.check());

// The MCP servers that come with the app, its system MCP servers, which every chat's
// claude starts with (see SystemMcpServers).
Bridge.handle('skills:load-system-mcp-servers', () => SystemMcpServers.list());

// The MCP servers removed on the page that your Claude Code settings now block, which
// claude no longer says it has, A to Z.
Bridge.handle('skills:load-removed-mcp-servers', () => CLAUDE_MCP_SERVERS.removed());

// Removes the MCP server the page sends from Claude Code, for every session (see
// RealClaudeMcpServers). It's one the page was given; its name is still checked, as it goes
// to claude or into your settings.
Bridge.handle('skills:remove-mcp-server', async (_event, server) => {
  if (typeof server?.name !== 'string' || server.name === '') return { problem: "Floqix couldn't tell which MCP server to remove." };
  return CLAUDE_MCP_SERVERS.remove(server);
});

// Has Claude Code load the removed MCP server the page names again.
Bridge.handle('skills:put-back-mcp-server', async (_event, name) => {
  if (typeof name !== 'string' || name === '') return { problem: "Floqix couldn't tell which MCP server to put back." };
  return CLAUDE_MCP_SERVERS.putBack(name);
});

// Asks claude which plugins are installed in Claude Code, and whether each is enabled, as
// the page opens, and as you come back to the window (see ClaudePlugins). A plugin or an MCP
// server that's new since is copied to each project then.
Bridge.handle('skills:check-plugins', () => {
  void FLOQIX_FOLDERS.copyMissing();
  return CLAUDE_PLUGINS.check();
});

// Has Claude Code load the plugin the page sends from now on, or no longer (enabled). It's
// one the page was given; its ID is still checked, as it goes to claude.
Bridge.handle('skills:set-plugin-enabled', async (_event, plugin, enabled) => {
  if (typeof plugin?.id !== 'string' || plugin.id === '' || typeof enabled !== 'boolean') return { problem: "Floqix couldn't tell which plugin to change." };
  return CLAUDE_PLUGINS.setEnabled(plugin, enabled);
});

// Uninstalls the plugin the page sends from Claude Code, for every session.
Bridge.handle('skills:uninstall-plugin', async (_event, plugin) => {
  if (typeof plugin?.id !== 'string' || plugin.id === '') return { problem: "Floqix couldn't tell which plugin to uninstall." };
  return CLAUDE_PLUGINS.uninstall(plugin);
});

// How the project the page names has the copies of what the page names (see FloqixFolders).
Bridge.handle('skills:check-copies', (_event, ids, projectId) => FLOQIX_FOLDERS.check(ids, projectId));

// Copies what the page names again to the project it names, in place of the copy there.
Bridge.handle('skills:resync-copy', (_event, id, projectId) => FLOQIX_FOLDERS.resync(id, projectId));

// Tells the page of each project that Floqix has copied to by itself.
FLOQIX_FOLDERS.onCopied((projectId) => Bridge.sendToAll('skills:copied', projectId));

Bridge.handle('skills:show-in-folder', (_event, folder) => {
  if (isFolder(folder)) Skills.showInFolder(folder);
});
