// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the plugins installed in Claude Code, as the Skills page lists them (see
// Plugin in src/lib/bridge.ts), from what claude plugin list --json printed: each one's
// ID, name, what it's for, where it comes from, whether it's enabled, why it couldn't be
// loaded when it couldn't, and what it gives Claude, A to Z by name; or, when claude
// couldn't say, why not.
//
// claude lists the plugins that each project's own settings install too, whichever folder
// it's asked in, as disabled where they aren't. Those are left out: only the sessions in
// that project have them, and claude would change them for the folder it's asked in, not
// for the project.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, PluginCheck, PluginContents } from '../../../../lib/bridge.ts';
import type { ClaudeCommandOutcome } from '../../../../lib/claude-command/ClaudeCommandOutcome.main.ts';
import type { ClaudePluginEntry } from './interfaces/ClaudePluginEntry.main.ts';
import { PluginFolder } from './pluginFolder.main.ts';

// What a plugin gives Claude, by its ID, the MCP servers Claude Code named for it, and the
// folder it's installed in, if it has one (see ClaudePlugins.contents).
type ContentsOf = (id: string, named: string[], installPath?: string) => PluginContents;

export class InstalledPlugins {
  // The marketplace that Claude Code's ID gives a plugin built into it.
  private static readonly BUILT_IN = 'builtin';

  // The version Claude Code gives a plugin that says none.
  private static readonly UNKNOWN_VERSION = 'unknown';

  // Claude Code's scopes, which say which settings install a plugin.
  private static readonly SCOPES = new Map([
    ['user', 'user'],
    ['project', 'project'],
    ['local', 'local'],
    ['managed', 'managed'],
    ['enterprise', 'managed'],
  ]);

  // What the page calls where a plugin comes from, when it doesn't come from a marketplace
  // of yours.
  private static readonly BUILT_IN_PLACE = 'Built into Claude Code';
  private static readonly MANAGED_PLACE = 'Managed by your organization';

  // What claude plugin list --json came to (outcome) in folder, for the page: the plugins,
  // or why claude couldn't say, in a sentence. What each gives Claude comes from
  // contentsOf.
  static checked(outcome: ClaudeCommandOutcome, folder: string, contentsOf: ContentsOf): PluginCheck {
    if (outcome.late) return { problem: "Claude Code didn't say which plugins it has in time." };
    if (outcome.error?.code === 'ENOENT') return { problem: "Claude Code isn't installed, so Floqix can't ask it for its plugins." };
    if (outcome.error) return { problem: `Claude Code couldn't start: ${outcome.error.message}` };
    const said = outcome.said.trim();
    if (outcome.code !== 0) return { problem: `Claude Code couldn't say which plugins it has${said ? `: ${said}` : `, and exited with code ${String(outcome.code)}.`}` };
    const list = InstalledPlugins.json(outcome.stdout);
    if (!Array.isArray(list)) return { problem: "Claude Code's list of its plugins didn't make sense to Floqix." };
    return { plugins: InstalledPlugins.fromList(list, folder, contentsOf) };
  }

  // The plugins claude listed (list) in folder, each as the page lists it, A to Z by name.
  // One with no ID is left out, and so is one installed for another folder alone.
  static fromList(list: unknown[], folder: string, contentsOf: ContentsOf): Plugin[] {
    return list
      .map((each) => InstalledPlugins.pluginOf(each, folder, contentsOf))
      .filter((plugin) => plugin !== undefined)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // A plugin as claude listed it in folder (listed), as the page lists it, or undefined
  // when it has no ID, or is installed for another folder alone. Its name and what it's for
  // come from its manifest, or else from what Claude Code says of one built in.
  private static pluginOf(listed: unknown, folder: string, contentsOf: ContentsOf) {
    if (typeof listed !== 'object' || listed === null) return undefined;
    // What claude listed of the plugin: each field is checked below before use.
    const entry = listed as ClaudePluginEntry;
    if (typeof entry.id !== 'string' || !entry.id || !InstalledPlugins.isInstalledFor(entry, folder)) return undefined;
    const at = entry.id.lastIndexOf('@');
    const bareName = at > 0 ? entry.id.slice(0, at) : entry.id;
    const marketplace = at > 0 ? entry.id.slice(at + 1) : '';
    const installPath = InstalledPlugins.text(entry.installPath);
    const manifest = installPath ? PluginFolder.manifest(installPath) : {};
    const builtIn = marketplace === InstalledPlugins.BUILT_IN;
    const scope = (typeof entry.scope === 'string' && InstalledPlugins.SCOPES.get(entry.scope)) || 'user';
    const version = InstalledPlugins.text(entry.version);
    const author = InstalledPlugins.authorOf(manifest.author);
    const loadErrors = InstalledPlugins.texts(entry.errors);
    return {
      id: entry.id,
      name: InstalledPlugins.text(entry.displayName) ?? InstalledPlugins.text(manifest.name) ?? bareName,
      description: InstalledPlugins.text(manifest.description) ?? InstalledPlugins.text(entry.summary) ?? '',
      ...(version && version !== InstalledPlugins.UNKNOWN_VERSION && { version }),
      ...(author && { author }),
      marketplace,
      builtIn,
      enabled: entry.enabled === true,
      ...(loadErrors.length > 0 && { loadErrors }),
      scope,
      place: InstalledPlugins.placeOf(builtIn, scope, marketplace),
      locked: entry.lock !== undefined || scope === 'managed',
      ...(installPath && { folder: installPath }),
      contents: contentsOf(entry.id, PluginFolder.keys(entry.mcpServers), installPath),
    };
  }

  // Whether the sessions in folder have the plugin claude listed (entry): one installed for
  // every folder, which names none, or for folder alone. claude names a folder with every
  // link in its path resolved, whichever way it was reached.
  private static isInstalledFor(entry: ClaudePluginEntry, folder: string) {
    const only = InstalledPlugins.text(entry.projectPath);
    if (only === undefined) return true;
    const real = fs.existsSync(folder) ? fs.realpathSync(folder) : folder;
    return [folder, real].some((each) => path.relative(each, only) === '');
  }

  // What the page calls where a plugin comes from: Claude Code itself, for one built in;
  // your organization, for one its managed settings install; or else the marketplace's
  // name.
  private static placeOf(builtIn: boolean, scope: string, marketplace: string) {
    if (builtIn) return InstalledPlugins.BUILT_IN_PLACE;
    if (scope === 'managed') return InstalledPlugins.MANAGED_PLACE;
    return marketplace || 'Claude Code';
  }

  // A plugin's author, as its manifest gives it (author): a name, or an object with one.
  private static authorOf(author: unknown) {
    if (typeof author === 'object' && author !== null && 'name' in author) return InstalledPlugins.text(author.name);
    return InstalledPlugins.text(author);
  }

  // value, when it's text with something in it, trimmed.
  private static text(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
  }

  // Each text in value with something in it, trimmed, or none when it isn't a list.
  private static texts(value: unknown) {
    if (!Array.isArray(value)) return [];
    return value.map((each: unknown) => InstalledPlugins.text(each)).filter((each) => each !== undefined);
  }

  // What text says as JSON, or undefined when it isn't JSON.
  private static json(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  }
}
