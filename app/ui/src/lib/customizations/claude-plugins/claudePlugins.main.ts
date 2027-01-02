// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the Skills page has Claude Code do with its plugins: say which are
// installed, enable or disable one, and uninstall one. RealClaudePlugins has the claude
// that's installed do it, and MockClaudePlugins does it on plugins of its own, for
// --mock-claude and the tests. ClaudePluginsProvider says which of them the app has. What
// each claude answers is read here, the same for both (see InstalledPlugins and PluginChanges).
import type { Plugin, PluginCheck, PluginChange, PluginContents } from '../../bridge.ts';
import type { ClaudeCommandOutcome } from '../../claude-command/ClaudeCommandOutcome.main.ts';
import { ClaudeConfigFolder } from '../../claudeConfigFolder.main.ts';
import { InstalledPlugins } from './installedPlugins.main.ts';
import { PluginChanges } from './pluginChanges.main.ts';

export abstract class ClaudePlugins {
  // The check of the plugins that's under way, or was last, and the one after it, once
  // someone has asked for it.
  private underWay: Promise<unknown> = Promise.resolve();
  private next?: Promise<PluginCheck>;

  // Which plugins are installed, and whether each is enabled, as the page lists them (see
  // InstalledPlugins). Claude Code is asked once at a time: all who ask while it's answering
  // share its next answer, as the one it's working on may be from before what they ask
  // about, such as a plugin that you've just disabled.
  check() {
    this.next ??= this.underWay.then(() => {
      this.next = undefined;
      const check = this.checked();
      this.underWay = check.catch(() => {});
      return check;
    });
    return this.next;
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

  // What claude plugin list --json comes to in your home folder, as every command here is
  // run there (see ClaudeCommand.run).
  protected abstract list(): Promise<ClaudeCommandOutcome>;

  // What claude plugin enable or disable (enabled) comes to, for the plugin with the ID id,
  // in scope's settings: one claude plugin can change, as its --scope takes it, user or
  // project (see Plugin's scope).
  protected abstract enable(id: string, scope: string, enabled: boolean): Promise<ClaudeCommandOutcome>;

  // What claude plugin uninstall comes to, for the plugin with the ID id, from scope's
  // settings.
  protected abstract remove(id: string, scope: string): Promise<ClaudeCommandOutcome>;

  // What the plugin with the ID id, installed in the folder installPath (none for one
  // built into Claude Code), gives Claude, with the MCP servers Claude Code named for it
  // (named).
  protected abstract contents(id: string, named: string[], installPath?: string): PluginContents;

  // The scope whose settings claude plugin changes for plugin, user or project (see Plugin's
  // scope), or undefined when your organization keeps it as it is.
  private static changeableScope(plugin: Plugin) {
    if (plugin.locked || plugin.scope === 'managed') return undefined;
    return plugin.scope;
  }

  private async checked() {
    return InstalledPlugins.checked(await this.list(), ClaudeConfigFolder.path(), (id, named, installPath) => this.contents(id, named, installPath));
  }
}
