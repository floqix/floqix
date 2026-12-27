// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: Claude Code's own folder on the local machine, which holds what it reads in every
// session there, such as your settings (see ClaudeSettingsFile) and your personal skills
// (see SkillFolders).
import os from 'node:os';
import path from 'node:path';

export class ClaudeConfigFolder {
  // Its path, given the environment (env) and your home folder (home): ~/.claude, unless
  // CLAUDE_CONFIG_DIR names another. The app runs in the environment it was started in and
  // passes it on to claude, so this is the folder claude uses too.
  static path(env: NodeJS.ProcessEnv = process.env, home = os.homedir()) {
    return env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude');
  }
}
