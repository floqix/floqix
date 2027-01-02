// Runs in the main process (see the top of main.ts): says which plugins the app shows of Claude
// Code's: those of the claude that's installed, or in an app started with --mock-claude, whose
// claude is a mock, a mock of them, so they can be tried and checked at no cost, and enabled,
// disabled and uninstalled, without touching Claude Code's settings.
import { AppFlags } from '../../app-flags/appFlags.main.ts';
import type { ClaudePlugins } from './claudePlugins.main.ts';
import { MockClaudePlugins } from './mockClaudePlugins.main.ts';
import { RealClaudePlugins } from './realClaudePlugins.main.ts';

export class ClaudePluginsProvider {
  // Claude Code's plugins.
  static get(): ClaudePlugins {
    return AppFlags.MOCK_CLAUDE.isGiven() ? new MockClaudePlugins() : new RealClaudePlugins();
  }
}
