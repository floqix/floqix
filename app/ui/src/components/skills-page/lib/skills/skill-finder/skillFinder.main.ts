// Searches a folder for skills, for the Skills page's Add skills (see
// SkillsPage.main.ts). It runs in the main process, and in the tests, as it needs no
// Electron.
import fs from 'node:fs';
import path from 'node:path';
import { FloqixFolder } from '../../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { FoundSkill, SkillSearch } from '../../../../../lib/bridge.ts';
import { SkillFolders } from '../../../../../lib/skill-folders/skillFolders.main.ts';
import { SearchLimit } from './searchLimit.main.ts';

export class SkillFinder {
  // The most folders a search looks in, so that searching a big folder, such as your home
  // folder, ends in seconds rather than going through the whole disk.
  static readonly SEARCH_LIMIT = 20000;

  // The folders a search never looks in: git's own, installed packages, and the copies of your
  // skills that Floqix keeps in each project.
  private static readonly SKIPPED = new Set(['.git', 'node_modules', FloqixFolder.NAME]);

  // The folders whose skills a search leaves out as tests' data, such as a repository's
  // tests, whatever the case of their names.
  private static readonly TEST_FOLDERS = new Set(['test', 'tests', '__tests__', 'fixtures', '__fixtures__', 'testdata']);

  // How many folders a search reads at once.
  private static readonly AT_ONCE = 16;

  // Searches root, and the folders in it, level by level, for skills (see look), given
  // your personal skills' folder (personal), and reads each one found (see
  // SkillFolders.readSkill), giving its folder's path within root. Within root, it leaves
  // out and counts the skills in another tool's folder, a hidden one other than .claude,
  // such as .cursor/skills, which Claude Code never loads (otherTools), and those in a
  // test folder, which are tests' data (tests). The skills come by name, each name's
  // copies in a .claude folder, the ones made for Claude Code, first. It stops after
  // limit folders, saying so (stopped).
  static async search(root: string, personal = SkillFolders.personalSkillsFolder(), limit = SkillFinder.SEARCH_LIMIT): Promise<SkillSearch> {
    const found: string[] = [];
    const searchLimit = new SearchLimit(limit);
    let level = [root];
    while (level.length > 0) {
      const results = await SkillFinder.mapLimited(searchLimit.take(level), SkillFinder.AT_ONCE, SkillFinder.look);
      level = results.flatMap((result) => result.folders);
      found.push(...results.flatMap((result) => result.skills));
      if (searchLimit.leftFoldersOut()) break;
    }
    const kept = found.filter((folder) => !SkillFinder.isTestData(root, folder) && !SkillFinder.isForOtherTool(root, folder));
    const otherTools = found.filter((folder) => SkillFinder.isForOtherTool(root, folder)).length;
    const tests = found.filter((folder) => SkillFinder.isTestData(root, folder)).length;
    const skills = await SkillFinder.mapLimited(kept, SkillFinder.AT_ONCE, async (folder): Promise<FoundSkill> => ({
      ...(await SkillFolders.readSkill(folder, personal)),
      relativePath: path.relative(root, folder) || path.basename(folder),
      forClaude: SkillFinder.foldersAbove(root, folder).includes('.claude'),
    }));
    skills.sort((a, b) => a.name.localeCompare(b.name) || Number(b.forClaude) - Number(a.forClaude) || a.path.localeCompare(b.path));
    return { name: path.basename(root) || root, skills, leftOutForOtherTools: otherTools, leftOutAsTests: tests, stopped: searchLimit.leftFoldersOut() };
  }

  // The names of the folders between root and the skill folder in it (folder).
  private static foldersAbove(root: string, folder: string) {
    return path.relative(root, folder).split(path.sep).slice(0, -1);
  }

  // Whether a search of root leaves out the skill folder in it (folder) as tests' data: a
  // folder above it is a test folder.
  private static isTestData(root: string, folder: string) {
    return SkillFinder.foldersAbove(root, folder).some((name) => SkillFinder.TEST_FOLDERS.has(name.toLowerCase()));
  }

  // Whether a search of root leaves out the skill folder in it (folder) as made for another
  // tool: a folder above it is a hidden folder other than .claude, and none is a test
  // folder, which makes it tests' data instead.
  private static isForOtherTool(root: string, folder: string) {
    if (SkillFinder.isTestData(root, folder)) return false;
    return SkillFinder.foldersAbove(root, folder).some((name) => name.startsWith('.') && name !== '.claude');
  }

  // Whether a folder with a SKILL.md in it is a skill: not when its name or its parent's
  // starts with a dot, as Claude Code leaves those out, such as the copies it keeps in
  // ~/.claude/skills while it syncs your skills from claude.ai.
  private static countsAsSkill(folder: string) {
    return !path.basename(folder).startsWith('.') && !path.basename(path.dirname(folder)).startsWith('.');
  }

  // What a search finds in folder: the folder itself, when it's a skill; or the skills
  // that links in it lead to, and the folders in it to search next. It doesn't look in a
  // folder it can't read or never looks in (see SKIPPED), or the worktrees that Claude Code
  // makes in a project's .claude/worktrees, which are copies of the project.
  private static async look(folder: string): Promise<{ skills: string[]; folders: string[] }> {
    let entries: fs.Dirent[];
    try {
      entries = await fs.promises.readdir(folder, { withFileTypes: true });
    } catch {
      return { skills: [], folders: [] };
    }
    if (entries.some((entry) => entry.name === SkillFolders.SKILL_FILE && !entry.isDirectory()) && SkillFinder.countsAsSkill(folder)) {
      return { skills: [folder], folders: [] };
    }
    const skills: string[] = [];
    const folders: string[] = [];
    for (const entry of entries) {
      const child = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        if (SkillFinder.SKIPPED.has(entry.name) || (entry.name === 'worktrees' && path.basename(folder) === '.claude')) continue;
        folders.push(child);
      } else if (entry.isSymbolicLink() && (await SkillFinder.isLinkedSkill(child))) {
        skills.push(child);
      }
    }
    return { skills, folders };
  }

  // Whether link leads to a skill's folder. A search takes such a link as the skill, as
  // Claude Code does, but doesn't follow links any further, which could lead it round in
  // circles.
  private static async isLinkedSkill(link: string) {
    try {
      if (!(await fs.promises.stat(link)).isDirectory()) return false;
      await fs.promises.access(path.join(link, SkillFolders.SKILL_FILE));
      return SkillFinder.countsAsSkill(link);
    } catch {
      return false;
    }
  }

  // fn of each of items, at most limit at once, in the items' order.
  private static async mapLimited<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
    const results = new Array<R>(items.length);
    // The workers share one iterator over the items, so each takes the next item left as
    // soon as it's free.
    const remaining = items.entries();
    async function work() {
      for (const [index, item] of remaining) results[index] = await fn(item);
    }
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, work));
    return results;
  }
}
