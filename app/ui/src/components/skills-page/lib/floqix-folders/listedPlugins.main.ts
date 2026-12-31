// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the plugins installed in Claude Code, as it last listed them, for FloqixFolders,
// which copies yours to your projects. You update a plugin in Claude Code, which doesn't tell
// the app, and which installs the new version in a folder of its own. So Claude Code has to be
// asked again before a copy is compared with a plugin, or made of one, or it would be the old
// version's.
import type { Plugin } from '../../../../lib/bridge.ts';
import type { ClaudePlugins } from '../claude-plugins/claudePlugins.main.ts';

export class ListedPlugins {
  private readonly claudePlugins: ClaudePlugins;
  private plugins: Plugin[] = [];
  private hasAnswer = false;
  // What was last asked of Claude Code, and what was asked first, answered or not.
  private asked = Promise.resolve();
  private first?: Promise<void>;

  constructor(claudePlugins: ClaudePlugins) {
    this.claudePlugins = claudePlugins;
  }

  // The plugins, as Claude Code last listed them, or none until it has.
  last() {
    return this.plugins;
  }

  // Whether Claude Code has answered since the app started, so that last gives those it has.
  hasAnswered() {
    return this.hasAnswer;
  }

  // Asks Claude Code for them again, and resolves once it has answered. When it can't say which
  // it has, those it last listed stay.
  askAgain() {
    this.asked = this.ask();
    this.first ??= this.asked;
    return this.asked;
  }

  // Resolves once Claude Code has answered, or at once when it isn't being asked.
  answered() {
    return this.asked;
  }

  // Resolves once Claude Code has answered for the first time since the app started, asking it
  // when nothing has yet. What it's being asked again meanwhile isn't waited for.
  answeredOnce() {
    return this.first ?? this.askAgain();
  }

  private async ask() {
    const { plugins } = await this.claudePlugins.check();
    this.plugins = plugins ?? this.plugins;
    this.hasAnswer = true;
  }
}
