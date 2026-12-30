// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: where skills' folders are, and reading one, for the Skills page (see
// SkillsPage.main.ts in src/components/skills-page/) and a chat's session.
import fs from 'node:fs';
import path from 'node:path';
import type { Skill } from '../bridge.ts';
import { ClaudeConfigFolder } from '../claudeConfigFolder.main.ts';
import { SkillFile } from './skillFile.main.ts';
import type { SkillFolderContents } from './SkillFolderContents.main.ts';

export class SkillFolders {
  // The file that makes a folder a skill, named as Claude Code names it.
  static readonly SKILL_FILE = 'SKILL.md';

  // Your personal skills' folder, whose skills Claude Code loads in every session: skills
  // in its own folder.
  static personalSkillsFolder() {
    return path.join(ClaudeConfigFolder.path(), 'skills');
  }

  // Where the skill in folder is, given your personal skills' folder (personal): in it; in
  // a project's .claude/skills, named for the project's folder; or elsewhere, named for the
  // nearest folder above it that isn't called skills and doesn't start with a dot, such as
  // skills-main for skills-main/skills/pdf.
  static whereIs(folder: string, personal: string): { scope: string; place: string } {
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
  static alwaysOnIn(folder: string, sessionFolder: string, personal = SkillFolders.personalSkillsFolder()) {
    if (SkillFolders.isInside(folder, personal)) return 'personal';
    const own = path.join(sessionFolder, '.claude', 'skills');
    if (SkillFolders.isInside(folder, own) || fs.existsSync(path.join(own, path.basename(folder), SkillFolders.SKILL_FILE))) return 'project';
    return undefined;
  }

  // Whether Claude Code finds the skill in folder by itself in the sessions in project, given your
  // personal skills' folder (personal): it's one of those, or it's in the project's own
  // .claude/skills.
  static isFoundByClaude(folder: string, project: string, personal = SkillFolders.personalSkillsFolder()) {
    return SkillFolders.isInside(folder, personal) || SkillFolders.isInside(folder, path.join(project, '.claude', 'skills'));
  }

  // The skill in folder as it is now, given your personal skills' folder (personal): what
  // its SKILL.md says, and its supporting files, the other files and folders in it, but
  // for hidden ones, whose names start with a dot. When the folder or its SKILL.md is
  // gone, it's marked missing, named for its folder.
  static async readSkill(folder: string, personal = SkillFolders.personalSkillsFolder()): Promise<Skill> {
    const where = SkillFolders.whereIs(folder, personal);
    const fallback = path.basename(folder) || folder;
    try {
      const [text, entries] = await Promise.all([
        fs.promises.readFile(path.join(folder, SkillFolders.SKILL_FILE), 'utf8'),
        fs.promises.readdir(folder, { withFileTypes: true }),
      ]);
      const files = entries
        .filter((entry) => entry.name !== SkillFolders.SKILL_FILE && !entry.name.startsWith('.'))
        .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
        .sort((a, b) => a.localeCompare(b));
      return SkillFolders.toSkill({ folder, text, files }, fallback, where);
    } catch {
      return { path: folder, name: fallback, description: '', instructions: '', files: [], ...where, missing: true };
    }
  }

  // The skill that a folder holds, given what was read from it and where it is (where): its
  // name and description are what its SKILL.md says, or folderName when that gives no name.
  static toSkill({ folder, text, files }: SkillFolderContents, folderName: string, where: { scope: string; place: string }): Skill {
    const file = SkillFile.parse(text);
    return {
      path: folder,
      name: file.name?.trim() || folderName,
      description: file.description?.trim() ?? '',
      instructions: file.instructions,
      files,
      ...where,
    };
  }

  // Whether folder is parent or inside it, as the system compares paths.
  private static isInside(folder: string, parent: string) {
    const relative = path.relative(parent, folder);
    return relative === '' || (relative.split(path.sep)[0] !== '..' && !path.isAbsolute(relative));
  }
}
