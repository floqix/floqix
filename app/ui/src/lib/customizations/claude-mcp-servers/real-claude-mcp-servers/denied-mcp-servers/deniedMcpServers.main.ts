// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers your own Claude Code settings block by name, in their
// deniedMcpServers list, which Claude Code reads in every session on the local machine (see
// ClaudeSettingsFile): it loads no server named there. The Skills page blocks a server there that it can't
// take out of where it comes from, such as a connector on your claude.ai account, and
// stops blocking it to put it back (see RealClaudeMcpServers). Only the list changes, and of
// it only the entries that name a server (serverName), as others name a command or a URL:
// the rest of the settings are written back as they were.
import type { ClaudeCodeSettings } from './ClaudeCodeSettings.main.ts';
import { ClaudeSettingsFile } from './claudeSettingsFile.main.ts';

export class DeniedMcpServers {
  // The list's key in the settings.
  private static readonly KEY = 'deniedMcpServers';

  // The settings file that has the list.
  private readonly file: string;

  // Those that the settings in file block, your own unless another is given, as the tests do.
  constructor(file = ClaudeSettingsFile.path()) {
    this.file = file;
  }

  // The names of the servers blocked, each once, as written; none when the file isn't there or
  // can't be read as settings.
  names(): string[] {
    try {
      const names = DeniedMcpServers.entries(ClaudeSettingsFile.read(this.file))
        .map((entry) => DeniedMcpServers.nameIn(entry))
        .filter((name) => name !== undefined);
      return [...new Set(names)];
    } catch {
      return [];
    }
  }

  // Has the settings block the server named name, unless they block it already, making the
  // file when there's none. Throws an error that says why, in a sentence, when the file can't be
  // read as settings, and then leaves it as it is.
  add(name: string) {
    const settings = ClaudeSettingsFile.read(this.file);
    const entries = DeniedMcpServers.entries(settings);
    if (entries.some((entry) => DeniedMcpServers.nameIn(entry) === name)) return;
    ClaudeSettingsFile.write(this.file, { ...settings, [DeniedMcpServers.KEY]: [...entries, { serverName: name }] });
  }

  // Has the settings stop blocking the server named name, taking the list out of them once it's
  // empty. Throws as add does.
  remove(name: string) {
    const settings = ClaudeSettingsFile.read(this.file);
    const entries = DeniedMcpServers.entries(settings);
    const kept = entries.filter((entry) => DeniedMcpServers.nameIn(entry) !== name);
    if (kept.length === entries.length) return;
    const others = Object.fromEntries(Object.entries(settings).filter(([key]) => key !== DeniedMcpServers.KEY));
    ClaudeSettingsFile.write(this.file, kept.length > 0 ? { ...settings, [DeniedMcpServers.KEY]: kept } : others);
  }

  // The list in settings, or none when it isn't there. Throws when it's there but isn't a
  // list, which Claude Code wouldn't read either.
  private static entries(settings: ClaudeCodeSettings): unknown[] {
    const list = settings[DeniedMcpServers.KEY];
    if (list === undefined) return [];
    if (!Array.isArray(list)) throw new Error("deniedMcpServers in your Claude Code settings isn't a list, so Floqix left it as it is.");
    return list;
  }

  // The name of the server entry blocks, or undefined for an entry that names a command
  // or a URL instead.
  private static nameIn(entry: unknown) {
    return typeof entry === 'object' && entry !== null && 'serverName' in entry && typeof entry.serverName === 'string' ? entry.serverName : undefined;
  }
}
