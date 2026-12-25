// Runs in the main process (see the top of main.ts): what the Skills page beside it
// (SkillsPage.tsx) asks for through window.skills (see preload.ts): the list of skills,
// kept in the app's data folder, each read from its folder; the skills that come with
// the app, its system skills; the system's folder picker; searching a folder for skills
// (see src/lib/skill-folders/skillFolders.main.ts); showing a skill in the system's file
// manager; and, for its MCP servers tab, the MCP servers Claude has, which claude says,
// those that come with the app, its system MCP servers, and those removed there that
// Claude Code's settings now block, with removing one and putting one back (see
// McpServerRemoval). The + menu under a chat's text box asks for the list of skills too,
// to install skills from it in the chat's session (see SkillList). Which hosts each skill is
// synced to is SkillSyncs' (src/lib/skill-syncs/skillSyncs.main.ts), which this has check
// them as the page opens, and drop those of a skill taken off the list.
import os from 'node:os';
import path from 'node:path';
import { app, shell } from 'electron';
import type { McpCheck, SessionSkill, Skill } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { AppPlugin } from '../../lib/appPlugin.main.ts';
import { FolderPicker } from '../../lib/folderPicker.main.ts';
import { JsonFile } from '../../lib/jsonFile.main.ts';
import { SkillFolders } from '../../lib/skill-folders/skillFolders.main.ts';
import { SkillSyncs } from '../../lib/skill-syncs/skillSyncs.main.ts';
import { McpServerRemoval } from './lib/mcp-server-removal/mcpServerRemoval.main.ts';
import { McpServers } from './lib/mcpServers.main.ts';
import { McpStatusCheck } from './lib/mcpStatusCheck.main.ts';
import { MockMcpServers } from './lib/mockMcpServers.main.ts';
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
// servers of its own (see MockMcpServers), so the MCP servers tab can be tried and checked
// at no cost, and its servers removed and put back without touching Claude Code's
// settings.
const MOCK_SERVERS = app.commandLine.hasSwitch('mock-claude') ? new MockMcpServers() : undefined;

// How long the app waits for claude to say which MCP servers it has, as it connects to
// each: a server on the web can take a while to answer, and one that never does shows as
// still connecting.
const MCP_CHECK_MS = 30_000;

// The check of the MCP servers under way, which a page that asks meanwhile shares, rather
// than starting another claude.
let mcpCheck: Promise<McpCheck> | undefined;

// The list, kept in the app's data folder as skills.json: { skills }, the skills'
// folders, in the order they were added.
function listFile() {
  return path.join(app.getPath('userData'), 'skills.json');
}

// Whether something the page sent, or the list file holds, is a folder's absolute path.
function isAbsolutePath(value: unknown): value is string {
  return typeof value === 'string' && path.isAbsolute(value);
}

// The skills' folders as the list was last saved, or none when it never was or can't be
// read.
function savedFolders(): string[] {
  // The file holds what skills:save wrote, which is all that writes it; each entry is
  // still checked.
  const saved = JsonFile.read(listFile()) as { skills?: unknown } | undefined;
  return Array.isArray(saved?.skills) ? saved.skills.filter(isAbsolutePath) : [];
}

Bridge.handle('skills:load', () => {
  SkillSyncs.checkAll();
  const personal = SkillFolders.personalSkillsFolder();
  return Promise.all(savedFolders().map((folder) => SkillFolders.readSkill(folder, personal)));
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
  const sessionFolder = isAbsolutePath(folder) ? folder : process.cwd();
  const skills = await Promise.all(savedFolders().map((each) => SkillFolders.readSkill(each, personal)));
  return skills
    .filter((skill) => !skill.missing)
    .map(({ path: skillPath, name, description }): SessionSkill => {
      const always = onHost === true ? undefined : SkillFolders.alwaysOnIn(skillPath, sessionFolder, personal);
      return always ? { path: skillPath, name, description, always } : { path: skillPath, name, description };
    });
});

// Writes the list whole, so the app closing mid-write never leaves half of it (see
// JsonFile).
Bridge.handle('skills:save', (_event, paths) => {
  if (!Array.isArray(paths)) return;
  const skills = paths.filter(isAbsolutePath);
  JsonFile.write(listFile(), { skills });
  SkillSyncs.keepSkills(skills);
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
  if (!isAbsolutePath(folder)) return { name: '', skills: [], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: false };
  return SkillFolders.searchForSkills(path.resolve(folder), SkillFolders.personalSkillsFolder());
});

// Asks claude which MCP servers Claude has in every session, and how each is, as the
// page opens: in your home folder, as Claude Code's own settings and your claude.ai
// account say them there, rather than in any project's, whose .mcp.json would add its own
// (see McpServers).
Bridge.handle('skills:check-mcp-servers', () => {
  mcpCheck ??= checkMcpServers().finally(() => {
    mcpCheck = undefined;
  });
  return mcpCheck;
});

async function checkMcpServers() {
  const answer = MOCK_SERVERS ? MOCK_SERVERS.answer() : await McpStatusCheck.run({ args: [], cwd: os.homedir(), ms: MCP_CHECK_MS });
  return McpServers.checked(answer);
}

// The MCP servers that come with the app, its system MCP servers, which every chat's
// claude starts with (see SystemMcpServers).
Bridge.handle('skills:load-system-mcp-servers', () => SystemMcpServers.list());

// The MCP servers removed on the page that your Claude Code settings now block, which
// claude no longer says it has, A to Z.
Bridge.handle('skills:load-removed-mcp-servers', () => McpServers.removed(MOCK_SERVERS ? MOCK_SERVERS.removed() : McpServerRemoval.removed()));

// Removes the MCP server the page sends from Claude Code, for every session (see
// McpServerRemoval). It's one the page was given; its name is still checked, as it goes
// to claude or into your settings.
Bridge.handle('skills:remove-mcp-server', (_event, server) => {
  if (typeof server?.name !== 'string' || server.name === '') return { problem: "Floqix couldn't tell which MCP server to remove." };
  return MOCK_SERVERS ? MOCK_SERVERS.remove(server) : McpServerRemoval.remove(server);
});

// Has Claude Code load the removed MCP server the page names again.
Bridge.handle('skills:put-back-mcp-server', (_event, name) => {
  if (typeof name !== 'string' || name === '') return { problem: "Floqix couldn't tell which MCP server to put back." };
  return MOCK_SERVERS ? MOCK_SERVERS.putBack(name) : McpServerRemoval.putBack(name);
});

// Shows the skill's SKILL.md picked out in its folder, which is the system's file
// manager's way to show a file.
Bridge.handle('skills:show-in-folder', (_event, folder) => {
  if (!isAbsolutePath(folder)) return;
  const file = path.join(folder, 'SKILL.md');
  if (HIDDEN) console.log(`Hidden, so not showing ${file}`);
  else shell.showItemInFolder(file);
});
