// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: your own Claude Code settings file, which Claude Code reads in every session on
// the local machine: where it is, reading it, and writing it back whole.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Claude Code's settings, as read from their file: an object, whose keys are kept.
export type ClaudeSettings = Record<string, unknown>;

export class ClaudeSettingsFile {
  // Its path, given the environment (env) and your home folder (home): settings.json in
  // Claude Code's own folder, which is ~/.claude unless CLAUDE_CONFIG_DIR names another, as
  // for your personal skills (see SkillFolders).
  static path(env: NodeJS.ProcessEnv = process.env, home = os.homedir()) {
    const config = env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude');
    return path.join(config, 'settings.json');
  }

  // The settings in file, or none when there's no file, or nothing in it. Throws when the
  // file can't be read, or doesn't hold an object of settings.
  static read(file: string): ClaudeSettings {
    let text: string;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return {};
      throw new Error(`Floqix couldn't read your Claude Code settings, in ${file}.`);
    }
    if (text.trim() === '') return {};
    const settings = ClaudeSettingsFile.parsed(text);
    if (!ClaudeSettingsFile.isSettings(settings)) {
      throw new Error(`Your Claude Code settings, in ${file}, aren't the JSON object Claude Code reads, so Floqix left them as they are.`);
    }
    return settings;
  }

  // Writes settings to file as Claude Code writes them, as JSON indented by two spaces,
  // whole: into a file beside it first, then over it, so that Claude Code, which reads
  // the file as it changes, never reads half of it. A file that links to another is
  // written where it links to, so the link stays, and with the other's permissions. The
  // file's folder is made first when it isn't there.
  static write(file: string, settings: ClaudeSettings) {
    const target = fs.existsSync(file) ? fs.realpathSync(file) : file;
    const mode = fs.existsSync(target) ? fs.statSync(target).mode : undefined;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(`${target}.tmp`, `${JSON.stringify(settings, null, 2)}\n`, mode === undefined ? undefined : { mode });
    fs.renameSync(`${target}.tmp`, target);
  }

  // What text holds as JSON, or undefined when it isn't JSON.
  private static parsed(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  }

  // Whether value is an object of settings, rather than a list or a value.
  private static isSettings(value: unknown): value is ClaudeSettings {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
