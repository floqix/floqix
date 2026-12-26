// The skills in a project's own .claude/skills folder, which Claude Code loads in every
// session in the project, for the app's Skills page to list beside yours. The host server
// reads them for a project on its host (projectSkills), and the app runs this same code
// for a project on the local machine, so it has to work on Windows and macOS as well.
//
// Each skill is a folder in .claude/skills with a SKILL.md in it, as Claude Code has them.
// Folders whose names start with a dot are left out, as Claude Code leaves them out, and so
// is a link, as a cloned repository could have one that leads out of the project. What a
// SKILL.md says is passed on as written, for the app to read its name and description.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { ProjectSkill } from '../interfaces/ProjectSkill.ts';

export class ProjectSkills {
  // The file that makes a folder a skill, named as Claude Code names it.
  static readonly SKILL_FILE = 'SKILL.md';

  // The most of a SKILL.md that's read, in bytes, so a huge file can't flood the app.
  static readonly MAX_TEXT = 256 * 1024;

  // The skills in the .claude/skills folder of the project in folder, by folder name, A
  // to Z: none when it has no such folder, or when folder isn't there.
  static async list(folder: string): Promise<ProjectSkill[]> {
    const skills = path.join(folder, '.claude', 'skills');
    const entries = await fs.readdir(skills, { withFileTypes: true }).catch(() => []);
    const names = entries
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));
    const read = await Promise.all(names.map((name) => ProjectSkills.read(path.join(skills, name))));
    return read.filter((skill) => skill !== undefined);
  }

  // The skill in folder, or undefined when it has no SKILL.md.
  private static async read(folder: string): Promise<ProjectSkill | undefined> {
    try {
      const [text, entries] = await Promise.all([ProjectSkills.readText(path.join(folder, ProjectSkills.SKILL_FILE)), fs.readdir(folder, { withFileTypes: true })]);
      const files = entries
        .filter((entry) => entry.name !== ProjectSkills.SKILL_FILE && !entry.name.startsWith('.'))
        .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
        .sort((a, b) => a.localeCompare(b));
      return { folder, text, files };
    } catch {
      return undefined;
    }
  }

  // The start of the file at file, up to MAX_TEXT bytes, as text.
  private static async readText(file: string) {
    const handle = await fs.open(file, 'r');
    try {
      const buffer = Buffer.alloc(ProjectSkills.MAX_TEXT);
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
      return buffer.subarray(0, bytesRead).toString('utf8');
    } finally {
      await handle.close();
    }
  }
}
