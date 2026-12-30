// The skills that a claude which works in a project finds by itself, without the project's .floqix
// folder: the project's own, in its .claude/skills, and the personal ones of the user it runs as,
// in Claude Code's own folder. Each is called what its folder is.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export class OwnSkills {
  private readonly folders: string[];

  // Those of a claude that works in the folder project, and runs in the environment env.
  constructor(project: string, env: NodeJS.ProcessEnv) {
    const claudeCode = env.CLAUDE_CONFIG_DIR?.trim() || path.join(os.homedir(), '.claude');
    this.folders = [path.join(project, '.claude', 'skills'), path.join(claudeCode, 'skills')];
  }

  // Whether one of them is called name.
  has(name: string) {
    return this.folders.some((folder) => fs.existsSync(path.join(folder, name, 'SKILL.md')));
  }
}
