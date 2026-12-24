// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: reading a skill's folder, and searching a folder for skills, for the Skills
// page (see SkillsPage.main.ts beside this file).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { FoundSkill, Skill, SkillScope, SkillSearch } from '../bridge.ts';
import { ListReader } from '../listReader.ts';
import { SearchLimit } from './searchLimit.main.ts';

export class SkillFolders {
  // The file that makes a folder a skill, named as Claude Code names it.
  static readonly SKILL_FILE = 'SKILL.md';

  // The most folders a search looks in, so that searching a big folder, such as your home
  // folder, ends in seconds rather than going through the whole disk.
  static readonly SEARCH_LIMIT = 20000;

  // The folders a search never looks in: git's own, and installed packages.
  private static readonly SKIPPED = new Set(['.git', 'node_modules']);

  // The folders whose skills a search leaves out as tests' data, such as a repository's
  // tests, whatever the case of their names.
  private static readonly TEST_FOLDERS = new Set(['test', 'tests', '__tests__', 'fixtures', '__fixtures__', 'testdata']);

  // How many folders a search reads at once.
  private static readonly AT_ONCE = 16;

  // Your personal skills' folder, whose skills Claude Code loads in every session: skills
  // in its own folder, which is ~/.claude unless CLAUDE_CONFIG_DIR names another. The app
  // runs in the environment it was started in and passes it on to claude, so this is the
  // folder claude uses too.
  static personalSkillsFolder(env: NodeJS.ProcessEnv = process.env, home = os.homedir()) {
    const config = env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude');
    return path.join(config, 'skills');
  }

  // Where the skill in folder is, given your personal skills' folder (personal): in it; in
  // a project's .claude/skills, named for the project's folder; or elsewhere, named for the
  // nearest folder above it that isn't called skills and doesn't start with a dot, such as
  // skills-main for skills-main/skills/pdf.
  static whereIs(folder: string, personal: string): { scope: SkillScope; place: string } {
    if (SkillFolders.isInside(folder, personal)) return { scope: 'personal', place: 'Personal' };
    const parent = path.dirname(folder);
    if (path.basename(parent) === 'skills' && path.basename(path.dirname(parent)) === '.claude') {
      const project = path.dirname(path.dirname(parent));
      return { scope: 'project', place: path.basename(project) || project };
    }
    let holder = parent;
    while (path.dirname(holder) !== holder && (path.basename(holder) === 'skills' || path.basename(holder).startsWith('.'))) {
      holder = path.dirname(holder);
    }
    return { scope: 'other', place: path.basename(holder) || holder };
  }

  // Why Claude loads the skill in folder in every session that works in sessionFolder,
  // given your personal skills' folder (personal), so it needn't be installed there: it's
  // one of your personal skills ('personal'); or it's in the session folder's own
  // .claude/skills, or a skill folder of the same name is, as in a fork's worktree, whose
  // .claude/skills is a copy of its project's ('project'). Undefined otherwise. Only the
  // session folder's own .claude/skills counts, not those of the folders above it.
  static alwaysOnIn(folder: string, sessionFolder: string, personal: string): 'personal' | 'project' | undefined {
    if (SkillFolders.isInside(folder, personal)) return 'personal';
    const own = path.join(sessionFolder, '.claude', 'skills');
    if (SkillFolders.isInside(folder, own) || fs.existsSync(path.join(own, path.basename(folder), SkillFolders.SKILL_FILE))) return 'project';
    return undefined;
  }

  // What a SKILL.md says (text): the name and description in its frontmatter, the YAML
  // between the --- lines at its top, and its instructions, the rest of it. Only those two
  // keys are read, each as a plain, quoted or block (| or >) value, which is all a skill's
  // name and description need. A file with no frontmatter is all instructions.
  static parseSkillFile(text: string): { name?: string; description?: string; instructions: string } {
    const lines = text.replace(/^﻿/, '').split(/\r?\n/);
    const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === '---');
    if (lines[0]?.trimEnd() !== '---' || end < 0) return { instructions: lines.join('\n').trim() };
    const fields = SkillFolders.frontmatterFields(lines.slice(1, end));
    return {
      name: fields.get('name'),
      description: fields.get('description'),
      instructions: lines
        .slice(end + 1)
        .join('\n')
        .trim(),
    };
  }

  // The skill in folder as it is now, given your personal skills' folder (personal): what
  // its SKILL.md says, and its supporting files, the other files and folders in it, but
  // for hidden ones, whose names start with a dot. When the folder or its SKILL.md is
  // gone, it's marked missing, named for its folder.
  static async readSkill(folder: string, personal: string): Promise<Skill> {
    const where = SkillFolders.whereIs(folder, personal);
    const fallback = path.basename(folder) || folder;
    try {
      const [text, entries] = await Promise.all([
        fs.promises.readFile(path.join(folder, SkillFolders.SKILL_FILE), 'utf8'),
        fs.promises.readdir(folder, { withFileTypes: true }),
      ]);
      const file = SkillFolders.parseSkillFile(text);
      const files = entries
        .filter((entry) => entry.name !== SkillFolders.SKILL_FILE && !entry.name.startsWith('.'))
        .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
        .sort((a, b) => a.localeCompare(b));
      return {
        path: folder,
        name: file.name?.trim() || fallback,
        description: file.description?.trim() ?? '',
        instructions: file.instructions,
        files,
        ...where,
      };
    } catch {
      return { path: folder, name: fallback, description: '', instructions: '', files: [], ...where, missing: true };
    }
  }

  // Searches root, and the folders in it, level by level, for skills (see look), given your
  // personal skills' folder (personal), and reads each one found (see readSkill), giving
  // its folder's path within root. Within root, it leaves out and counts the skills in
  // another tool's folder, a hidden one other than .claude, such as .cursor/skills, which
  // Claude Code never loads (otherTools), and those in a test folder, which are tests'
  // data (tests). The skills come by name, each name's copies in a .claude folder, the
  // ones made for Claude Code, first. It stops after limit folders, saying so (stopped).
  static async searchForSkills(root: string, personal: string, limit = SkillFolders.SEARCH_LIMIT): Promise<SkillSearch> {
    const found: string[] = [];
    const searchLimit = new SearchLimit(limit);
    let level = [root];
    while (level.length > 0) {
      const results = await SkillFolders.mapLimited(searchLimit.take(level), SkillFolders.AT_ONCE, SkillFolders.look);
      level = results.flatMap((result) => result.folders);
      found.push(...results.flatMap((result) => result.skills));
      if (searchLimit.leftFoldersOut()) break;
    }
    const kept = found.filter((folder) => SkillFolders.leftOutAs(root, folder) === undefined);
    const otherTools = found.filter((folder) => SkillFolders.leftOutAs(root, folder) === 'otherTools').length;
    const tests = found.filter((folder) => SkillFolders.leftOutAs(root, folder) === 'tests').length;
    const skills = await SkillFolders.mapLimited(kept, SkillFolders.AT_ONCE, async (folder): Promise<FoundSkill> => ({
      ...(await SkillFolders.readSkill(folder, personal)),
      relativePath: path.relative(root, folder) || path.basename(folder),
      forClaude: SkillFolders.foldersAbove(root, folder).includes('.claude'),
    }));
    skills.sort((a, b) => a.name.localeCompare(b.name) || Number(b.forClaude) - Number(a.forClaude) || a.path.localeCompare(b.path));
    return { name: path.basename(root) || root, skills, leftOutForOtherTools: otherTools, leftOutAsTests: tests, stopped: searchLimit.leftFoldersOut() };
  }

  // The names of the folders between root and the skill folder in it (folder).
  private static foldersAbove(root: string, folder: string) {
    return path.relative(root, folder).split(path.sep).slice(0, -1);
  }

  // Why a search of root leaves out the skill folder in it (folder): as tests' data, when a
  // folder above it is a test folder ('tests'), or as made for another tool, when one is a
  // hidden folder other than .claude ('otherTools'). Undefined when the search keeps it.
  private static leftOutAs(root: string, folder: string): 'tests' | 'otherTools' | undefined {
    const above = SkillFolders.foldersAbove(root, folder);
    if (above.some((name) => SkillFolders.TEST_FOLDERS.has(name.toLowerCase()))) return 'tests';
    if (above.some((name) => name.startsWith('.') && name !== '.claude')) return 'otherTools';
    return undefined;
  }

  // Whether folder is parent or inside it, as the system compares paths.
  private static isInside(folder: string, parent: string) {
    const relative = path.relative(parent, folder);
    return relative === '' || (relative.split(path.sep)[0] !== '..' && !path.isAbsolute(relative));
  }

  // The top-level keys of frontmatter (lines) and their values, each value with the
  // indented lines under its key.
  private static frontmatterFields(lines: string[]) {
    const fields = new Map<string, string>();
    const reader = new ListReader(lines);
    while (reader.hasNext()) {
      const match = /^([A-Za-z_][\w-]*)[ \t]*:(?:[ \t]+(.*?))?[ \t]*$/.exec(reader.next());
      if (!match) continue;
      const rest = reader.nextWhile((line) => line.trim() === '' || /^[ \t]/.test(line));
      fields.set(match[1], SkillFolders.valueOf(match[2] ?? '', rest));
    }
    return fields;
  }

  // A key's value, from what follows its colon (first) and the lines under it (rest): a
  // block, which keeps its lines (|) or joins them into one (>); a quoted string, with its
  // quotes and escapes undone; or plain text, its lines joined into one.
  private static valueOf(first: string, rest: string[]) {
    const block = /^([|>])[+-]?\d*[ \t]*(?:#.*)?$/.exec(first);
    if (block) {
      const lines = SkillFolders.dedented(rest);
      return (block[1] === '|' ? lines.join('\n') : SkillFolders.folded(lines)).trim();
    }
    const joined = [first, ...rest.map((line) => line.trim())].filter(Boolean).join(' ');
    if (joined.startsWith('"')) return SkillFolders.unquoteDouble(joined);
    if (joined.startsWith("'")) return SkillFolders.unquoteSingle(joined);
    return joined;
  }

  // The lines with the indent they all share taken off.
  private static dedented(lines: string[]) {
    const indents = lines.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length);
    const cut = indents.length > 0 ? Math.min(...indents) : 0;
    return lines.map((line) => line.slice(cut));
  }

  // A folded block's lines as one line each paragraph, paragraphs parted by a blank line.
  private static folded(lines: string[]) {
    let text = '';
    for (const line of lines) {
      if (line.trim() === '') text += '\n';
      else text += (text && !text.endsWith('\n') ? ' ' : '') + line.trim();
    }
    return text;
  }

  // A double-quoted string's text, up to its closing quote, with its escapes undone.
  private static unquoteDouble(text: string) {
    const chars = new ListReader(text, 1);
    let value = '';
    while (chars.hasNext()) {
      const char = chars.next();
      if (char === '"') break;
      if (char === '\\' && chars.hasNext()) {
        const escaped = chars.next();
        value += escaped === 'n' ? '\n' : escaped === 't' ? '\t' : escaped;
      } else {
        value += char;
      }
    }
    return value;
  }

  // A single-quoted string's text, up to its closing quote, a doubled quote standing for
  // one.
  private static unquoteSingle(text: string) {
    const chars = new ListReader(text, 1);
    let value = '';
    while (chars.hasNext()) {
      const char = chars.next();
      if (char === "'") {
        if (chars.peek() !== "'") break;
        chars.next();
      }
      value += char;
    }
    return value;
  }

  // Whether a folder with a SKILL.md in it is a skill: not when its name or its parent's
  // starts with a dot, as Claude Code leaves those out, such as the copies it keeps in
  // ~/.claude/skills while it syncs your skills from claude.ai.
  private static countsAsSkill(folder: string) {
    return !path.basename(folder).startsWith('.') && !path.basename(path.dirname(folder)).startsWith('.');
  }

  // What a search finds in folder: the folder itself, when it's a skill; or the skills
  // that links in it lead to, and the folders in it to search next. It doesn't look in a
  // folder it can't read, git's own or installed packages, or the worktrees that Claude
  // Code makes in a project's .claude/worktrees, which are copies of the project.
  private static async look(folder: string): Promise<{ skills: string[]; folders: string[] }> {
    let entries: fs.Dirent[];
    try {
      entries = await fs.promises.readdir(folder, { withFileTypes: true });
    } catch {
      return { skills: [], folders: [] };
    }
    if (entries.some((entry) => entry.name === SkillFolders.SKILL_FILE && !entry.isDirectory()) && SkillFolders.countsAsSkill(folder)) {
      return { skills: [folder], folders: [] };
    }
    const skills: string[] = [];
    const folders: string[] = [];
    for (const entry of entries) {
      const child = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        if (SkillFolders.SKIPPED.has(entry.name) || (entry.name === 'worktrees' && path.basename(folder) === '.claude')) continue;
        folders.push(child);
      } else if (entry.isSymbolicLink() && (await SkillFolders.isLinkedSkill(child))) {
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
      return SkillFolders.countsAsSkill(link);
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
