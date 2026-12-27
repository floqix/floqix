// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the plugins of the claude that's installed, through its claude plugin
// commands (see ClaudeCommand.run), asked in your home folder, as the MCP servers are (see
// RealClaudeMcp), so a plugin a project's own settings install doesn't show.
import type { PluginContents } from '../../../../lib/bridge.ts';
import { ClaudeCommand } from '../../../../lib/claude-command/claudeCommand.main.ts';
import { type ChangeableScope, ClaudePlugins } from './claudePlugins.main.ts';
import { PluginFolder } from './pluginFolder.main.ts';

export class RealClaudePlugins extends ClaudePlugins {
  // How long claude may take to list its plugins, which it does from its settings, without
  // reaching the web.
  private static readonly LIST_MS = 30_000;

  // How long claude may take to change one, as uninstalling one deletes its folder.
  private static readonly CHANGE_MS = 60_000;

  // claude's arguments for each command, the plugin's ID last, after --, so that an ID
  // starting with a dash is taken as an ID.
  static listArgs() {
    return ['list', '--json'];
  }

  static enableArgs(id: string, scope: ChangeableScope, enabled: boolean) {
    return [enabled ? 'enable' : 'disable', '--scope', scope, '--', id];
  }

  static uninstallArgs(id: string, scope: ChangeableScope) {
    return ['uninstall', '--scope', scope, '--', id];
  }

  protected list() {
    return RealClaudePlugins.run(RealClaudePlugins.listArgs(), RealClaudePlugins.LIST_MS);
  }

  protected enable(id: string, scope: ChangeableScope, enabled: boolean) {
    return RealClaudePlugins.run(RealClaudePlugins.enableArgs(id, scope, enabled), RealClaudePlugins.CHANGE_MS);
  }

  protected remove(id: string, scope: ChangeableScope) {
    return RealClaudePlugins.run(RealClaudePlugins.uninstallArgs(id, scope), RealClaudePlugins.CHANGE_MS);
  }

  // What the plugin gives Claude, from its folder, or, for one built into Claude Code,
  // which has none, nothing but the MCP servers Claude Code named for it.
  protected contents(_id: string, installPath: string | undefined, named: string[]): PluginContents {
    if (installPath) return PluginFolder.contents(installPath, named);
    return { skills: [], commands: [], agents: [], mcpServers: [...named].sort((a, b) => a.localeCompare(b)), hooks: false };
  }

  // Runs claude plugin with args, giving it ms to end.
  private static run(args: string[], ms: number) {
    return ClaudeCommand.run(['plugin', ...args], ms);
  }
}
