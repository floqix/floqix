// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers your own Claude Code settings block by name, in their
// deniedMcpServers list, which Claude Code reads in every session on the local machine:
// it loads no server named there. The Skills page blocks a server there that it can't
// take out of where it comes from, such as a connector on your claude.ai account, and
// stops blocking it to put it back (see McpServerRemoval). Only the list changes, and of
// it only the entries that name a server (serverName), as others name a command or an
// address: the rest of the settings are written back as they were.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Claude Code's settings, as read from their file: an object, whose keys are kept.
type Settings = Record<string, unknown>;

export class DeniedMcpServers {
  // The list's key in the settings.
  private static readonly KEY = 'deniedMcpServers';

  // Your own Claude Code settings file, given the environment (env) and your home folder
  // (home): settings.json in Claude Code's own folder, which is ~/.claude unless
  // CLAUDE_CONFIG_DIR names another, as for your personal skills (see SkillFolders).
  static settingsFile(env: NodeJS.ProcessEnv = process.env, home = os.homedir()) {
    const config = env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude');
    return path.join(config, 'settings.json');
  }

  // The names of the servers the settings in file block, each once, as written; none when
  // the file isn't there or can't be read as settings.
  static names(file: string): string[] {
    try {
      const names = DeniedMcpServers.entries(DeniedMcpServers.read(file))
        .map((entry) => DeniedMcpServers.nameIn(entry))
        .filter((name) => name !== undefined);
      return [...new Set(names)];
    } catch {
      return [];
    }
  }

  // Has the settings in file block the server named name, unless they block it already,
  // making the file when there's none. Throws an error that says why, in a sentence, when
  // the file can't be read as settings, and then leaves it as it is.
  static add(file: string, name: string) {
    const settings = DeniedMcpServers.read(file);
    const entries = DeniedMcpServers.entries(settings);
    if (entries.some((entry) => DeniedMcpServers.nameIn(entry) === name)) return;
    DeniedMcpServers.write(file, { ...settings, [DeniedMcpServers.KEY]: [...entries, { serverName: name }] });
  }

  // Has the settings in file stop blocking the server named name, taking the list out of
  // them once it's empty. Throws as add does.
  static remove(file: string, name: string) {
    const settings = DeniedMcpServers.read(file);
    const entries = DeniedMcpServers.entries(settings);
    const kept = entries.filter((entry) => DeniedMcpServers.nameIn(entry) !== name);
    if (kept.length === entries.length) return;
    const others = Object.fromEntries(Object.entries(settings).filter(([key]) => key !== DeniedMcpServers.KEY));
    DeniedMcpServers.write(file, kept.length > 0 ? { ...settings, [DeniedMcpServers.KEY]: kept } : others);
  }

  // The settings in file, or none when there's no file, or nothing in it. Throws when the
  // file can't be read, or doesn't hold an object of settings.
  private static read(file: string): Settings {
    let text: string;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return {};
      throw new Error(`Floqix couldn't read your Claude Code settings, in ${file}.`);
    }
    if (text.trim() === '') return {};
    const settings = DeniedMcpServers.parsed(text);
    if (!DeniedMcpServers.isSettings(settings)) {
      throw new Error(`Your Claude Code settings, in ${file}, aren't the JSON object Claude Code reads, so Floqix left them as they are.`);
    }
    return settings;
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
  private static isSettings(value: unknown): value is Settings {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  // The list in settings, or none when it isn't there. Throws when it's there but isn't a
  // list, which Claude Code wouldn't read either.
  private static entries(settings: Settings): unknown[] {
    const list = settings[DeniedMcpServers.KEY];
    if (list === undefined) return [];
    if (!Array.isArray(list)) throw new Error("deniedMcpServers in your Claude Code settings isn't a list, so Floqix left it as it is.");
    return list;
  }

  // The name of the server entry blocks, or undefined for an entry that names a command
  // or an address instead.
  private static nameIn(entry: unknown) {
    return typeof entry === 'object' && entry !== null && 'serverName' in entry && typeof entry.serverName === 'string' ? entry.serverName : undefined;
  }

  // Writes settings to file as Claude Code writes them, as JSON indented by two spaces,
  // whole: into a file beside it first, then over it, so that Claude Code, which reads
  // the file as it changes, never reads half of it. A file that links to another is
  // written where it links to, so the link stays, and with the other's permissions. The
  // file's folder is made first when it isn't there.
  private static write(file: string, settings: Settings) {
    const target = fs.existsSync(file) ? fs.realpathSync(file) : file;
    const mode = fs.existsSync(target) ? fs.statSync(target).mode : undefined;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(`${target}.tmp`, `${JSON.stringify(settings, null, 2)}\n`, mode === undefined ? undefined : { mode });
    fs.renameSync(`${target}.tmp`, target);
  }
}
