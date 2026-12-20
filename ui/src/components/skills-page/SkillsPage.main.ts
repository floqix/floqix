// Runs in the main process (see the top of main.ts): what the Skills page beside it
// (SkillsPage.tsx) asks for through window.skills (see preload.ts): the list of skills,
// kept in the app's data folder, each read from its folder; the skills that come with
// the app, its system skills; the system's folder picker; searching a folder for skills
// (see skillFolders.main.ts); and showing a skill in the system's file manager. The +
// menu under a chat's text box asks for the list too, to install skills from it in the
// chat's session (see SkillList).
import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, dialog, shell, type OpenDialogOptions } from 'electron';
import type { SessionSkill, Skill } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge.main.ts';
import { AppPlugin } from '../../lib/appPlugin.main.ts';
import { SkillFolders } from './skillFolders.main.ts';

// What the Skills page calls where a system skill is, under its name in its details.
const SYSTEM_PLACE = 'Comes with Floqix';

// An app started with --hidden (see main.ts) shows neither the folder picker nor the file
// manager, as either would come up on the screen: it only logs them. Its folder picker
// answers with the folder given as --pick-folder=<folder>, so a check can add skills, or
// with none.
const HIDDEN = app.commandLine.hasSwitch('hidden');
const PICKED = app.commandLine.getSwitchValue('pick-folder');

// The list, kept in the app's data folder as skills.json: { skills }, the skills'
// folders, in the order they were added.
function listFile() {
  return path.join(app.getPath('userData'), 'skills.json');
}

// Whether something the page sent, or the list file holds, is a folder's full path.
function isFullPath(value: unknown): value is string {
  return typeof value === 'string' && path.isAbsolute(value);
}

// The skills' folders as the list was last saved, or none when it never was or can't be
// read.
function savedFolders(): string[] {
  try {
    // The file holds what skills:save wrote, which is all that writes it; each entry
    // is still checked.
    const saved = JSON.parse(fs.readFileSync(listFile(), 'utf8')) as { skills?: unknown };
    return Array.isArray(saved.skills) ? saved.skills.filter(isFullPath) : [];
  } catch {
    return [];
  }
}

Bridge.handle('skills:load', () => {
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
// project, where the app started, as claude then does (see TabClaude in
// src/components/claude-input/lib/tabClaude.main.ts). Each says why Claude loads it there anyway, if it does.
Bridge.handle('skills:for-session', async (_event, folder) => {
  const personal = SkillFolders.personalSkillsFolder();
  const sessionFolder = isFullPath(folder) ? folder : process.cwd();
  const skills = await Promise.all(savedFolders().map((each) => SkillFolders.readSkill(each, personal)));
  return skills
    .filter((skill) => !skill.missing)
    .map(({ path: skillPath, name, description }): SessionSkill => {
      const always = SkillFolders.alwaysOnIn(skillPath, sessionFolder, personal);
      return always ? { path: skillPath, name, description, always } : { path: skillPath, name, description };
    });
});

// Writes the list whole: into a file beside it first, then over it, so the app closing
// mid-write never leaves half a file.
Bridge.handle('skills:save', (_event, paths) => {
  if (!Array.isArray(paths)) return;
  const file = listFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, JSON.stringify({ skills: paths.filter(isFullPath) }));
  fs.renameSync(`${file}.tmp`, file);
});

// Opens the system's folder picker over the window that asked, and resolves with the
// folder picked, or null.
Bridge.handle('skills:choose-folder', async (event) => {
  if (HIDDEN) {
    console.log(`Hidden, so not showing the folder picker; picking ${PICKED || 'nothing'}`);
    return PICKED || null;
  }
  const options: OpenDialogOptions = { title: 'Choose a folder to search for skills', properties: ['openDirectory'] };
  const window = BrowserWindow.fromWebContents(event.sender);
  const result = window ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options);
  return result.canceled ? null : (result.filePaths[0] ?? null);
});

Bridge.handle('skills:search', (_event, folder) => {
  if (!isFullPath(folder)) return { name: '', skills: [], otherTools: 0, tests: 0, stopped: false };
  return SkillFolders.searchForSkills(path.resolve(folder), SkillFolders.personalSkillsFolder());
});

// Shows the skill's SKILL.md picked out in its folder, which is the system's file
// manager's way to show a file.
Bridge.handle('skills:show-in-folder', (_event, folder) => {
  if (!isFullPath(folder)) return;
  const file = path.join(folder, 'SKILL.md');
  if (HIDDEN) console.log(`Hidden, so not showing ${file}`);
  else shell.showItemInFolder(file);
});
