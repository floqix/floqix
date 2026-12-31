// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: where the app's own Claude Code plugin is, and the skills in it, which come
// with the app (see plugin/CLAUDE.md in the app's folder). Every chat's claude starts
// with the plugin, so every session has them (see ClaudeStarter), one on the local machine
// from its folder (see args) and one in a container or on an SSH host from its files, which
// the app sends there (see files), and the Skills page lists them as system skills (see
// SkillsPage.main.ts).
import fs from 'node:fs';
import path from 'node:path';
import type { FileTexts } from '../../../host/src/protocol/interfaces/FileTexts.ts';

export class AppPlugin {
  // The plugin's name, as its manifest gives it (.claude-plugin/plugin.json), which claude
  // puts before the name of each of its skills, such as floqix:task.
  static readonly NAME = 'floqix';

  // The plugin's folder, in the app's folder or beside it (see folder).
  static readonly FOLDER = 'plugin';

  // The folder in the plugin that its skills are in, one folder each, as in any plugin.
  private static readonly SKILLS = 'skills';

  // The file that makes a folder a skill, named as Claude Code names it.
  private static readonly SKILL_FILE = 'SKILL.md';

  // The plugin's notes, for those who work on it, which claude has no use for.
  private static readonly NOTES = 'CLAUDE.md';

  // Where the plugin is, given the app's folder (appPath, as Electron's app.getAppPath()
  // gives it). Run from source, it's in the app's folder. Packed into an installer, the
  // app runs from an archive, app.asar, which claude, another program, can't read into,
  // so the installers carry the plugin beside it, in the folder the archive is in (see
  // extraResources in electron-builder.ts).
  static folder(appPath: string) {
    const home = path.extname(appPath) === '.asar' ? path.dirname(appPath) : appPath;
    return path.join(home, AppPlugin.FOLDER);
  }

  // claude's arguments that start it with the plugin in folder, or none when it isn't
  // there, so that claude still starts.
  static args(folder: string) {
    return fs.existsSync(folder) ? ['--plugin-dir', folder] : [];
  }

  // The text of each file of the plugin in folder but its notes, by its path in the folder,
  // with slashes, for the host server to start a claude on a host with, as claude there can't
  // reach the folder (see start in app/host/src/protocol/interfaces/Requests.ts); or nothing
  // when the plugin isn't there, so that claude still starts.
  static files(folder: string) {
    if (!fs.existsSync(folder)) return undefined;
    const files = fs
      .readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)))
      .filter((file) => file !== AppPlugin.NOTES);
    const texts: FileTexts = Object.fromEntries(files.map((file) => [file.split(path.sep).join('/'), fs.readFileSync(path.join(folder, file), 'utf8')]));
    return texts;
  }

  // The folders of the skills in the plugin in folder, A to Z: each folder in its skills
  // folder that has a SKILL.md in it. None when it has no skills folder.
  static skillFolders(folder: string) {
    const skills = path.join(folder, AppPlugin.SKILLS);
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(skills, { withFileTypes: true });
    } catch {
      return [];
    }
    return entries
      .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(skills, entry.name, AppPlugin.SKILL_FILE)))
      .map((entry) => path.join(skills, entry.name))
      .sort((a, b) => a.localeCompare(b));
  }
}
