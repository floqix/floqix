// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the Skills page has Claude Code do with its plugins: say which are
// installed, enable or disable one, and uninstall one. RealClaudePlugins has the claude
// that's installed do it, and MockClaudePlugins does it on plugins of its own, for
// --mock-claude and the tests. What each claude answers is read here, the same for both
// (see InstalledPlugins and PluginChanges).
import type { Plugin, PluginCheck, PluginChange, PluginContents, PluginScope } from '../../../../lib/bridge.ts';
import { InstalledPlugins } from './installedPlugins.main.ts';
import { PluginChanges } from './pluginChanges.main.ts';

// What came of running claude plugin with some arguments: it ended, with its exit code,
// what it printed on stdout, and the end of all it said, on stdout and stderr (said); it
// couldn't start (failed, with the error, whose code is ENOENT when claude isn't
// installed); or it didn't end in time (late).
export type ClaudePluginOutcome =
  | { kind: 'ended'; code: number | null; stdout: string; said: string }
  | { kind: 'failed'; error: NodeJS.ErrnoException }
  | { kind: 'late' };

// The scopes whose settings claude plugin can change, as its --scope takes them.
export type ChangeableScope = Exclude<PluginScope, 'managed'>;

export abstract class ClaudePlugins {
  // The check of the plugins under way, which a page that asks meanwhile shares, rather
  // than having Claude Code asked again.
  private underWay: Promise<PluginCheck> | undefined;

  // Which plugins are installed, and whether each is enabled, as the page lists them (see
  // InstalledPlugins).
  check() {
    this.underWay ??= this.checked().finally(() => {
      this.underWay = undefined;
    });
    return this.underWay;
  }

  // Has Claude Code load plugin from now on (enabled), or no longer, in the settings that
  // install it, and resolves with what came of it. One your organization keeps as it is
  // isn't changed.
  async setEnabled(plugin: Plugin, enabled: boolean): Promise<PluginChange> {
    const scope = ClaudePlugins.changeableScope(plugin);
    if (!scope) return { problem: PluginChanges.LOCKED };
    return PluginChanges.of(await this.enable(plugin.id, scope, enabled), enabled ? 'enable' : 'disable');
  }

  // Uninstalls plugin from Claude Code, from the settings that install it, and resolves
  // with what came of it. One built into Claude Code, or that your organization keeps as
  // it is, isn't uninstalled.
  async uninstall(plugin: Plugin): Promise<PluginChange> {
    if (plugin.builtIn) return { problem: PluginChanges.BUILT_IN };
    const scope = ClaudePlugins.changeableScope(plugin);
    if (!scope) return { problem: PluginChanges.LOCKED };
    return PluginChanges.of(await this.remove(plugin.id, scope), 'uninstall');
  }

  // What claude plugin list --json comes to.
  protected abstract list(): Promise<ClaudePluginOutcome>;

  // What claude plugin enable or disable (enabled) comes to, for the plugin with the ID id,
  // in scope's settings.
  protected abstract enable(id: string, scope: ChangeableScope, enabled: boolean): Promise<ClaudePluginOutcome>;

  // What claude plugin uninstall comes to, for the plugin with the ID id, from scope's
  // settings.
  protected abstract remove(id: string, scope: ChangeableScope): Promise<ClaudePluginOutcome>;

  // What the plugin with the ID id, installed in the folder installPath (none for one
  // built into Claude Code), gives Claude, with the MCP servers Claude Code named for it
  // (named).
  protected abstract contents(id: string, installPath: string | undefined, named: string[]): PluginContents;

  // The scope whose settings claude plugin changes for plugin, or undefined when your
  // organization keeps it as it is.
  private static changeableScope(plugin: Plugin): ChangeableScope | undefined {
    if (plugin.locked || plugin.scope === 'managed') return undefined;
    return plugin.scope;
  }

  private async checked() {
    return InstalledPlugins.checked(await this.list(), (id, installPath, named) => this.contents(id, installPath, named));
  }
}
