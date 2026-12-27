// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what came of having claude enable, disable or uninstall a plugin, for the
// Skills page (see ClaudePlugins): nothing once it's done, or why it couldn't be, in
// claude's words where it gave some.
import type { PluginChange } from '../../../../lib/bridge.ts';
import type { ClaudeCommandOutcome } from '../../../../lib/claude-command/claudeCommandRun.main.ts';

// What the page asked claude to do with a plugin.
type PluginAction = 'enable' | 'disable' | 'uninstall';

export class PluginChanges {
  // Why a plugin your organization keeps as it is can't be changed.
  static readonly LOCKED = "Your organization manages it, so it can't be changed here.";

  // Why a plugin built into Claude Code can't be uninstalled.
  static readonly BUILT_IN = "It's built into Claude Code, so it can't be uninstalled. Disable it instead.";

  // The mark claude puts before what it says when it fails, which the page leaves out.
  private static readonly FAILED_MARK = /^✘\s*/u;

  // What running claude (outcome) to do what it was asked (verb) came to.
  static of(outcome: ClaudeCommandOutcome, verb: PluginAction): PluginChange {
    if (outcome.kind === 'late') return { problem: `Claude Code didn't ${verb} it in time.` };
    if (outcome.kind === 'failed' && outcome.error.code === 'ENOENT') return { problem: `Claude Code isn't installed, so Floqix can't ${verb} it.` };
    if (outcome.kind === 'failed') return { problem: `Claude Code couldn't start: ${outcome.error.message}` };
    if (outcome.code === 0) return {};
    const said = outcome.said.trim().replace(PluginChanges.FAILED_MARK, '');
    return { problem: said || `Claude Code couldn't ${verb} it, and exited with code ${String(outcome.code)}.` };
  }
}
