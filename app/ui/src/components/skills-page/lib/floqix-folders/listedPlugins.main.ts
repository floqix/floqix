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
  // What was last asked of Claude Code, answered or not.
  private asked = Promise.resolve();

  constructor(claudePlugins: ClaudePlugins) {
    this.claudePlugins = claudePlugins;
  }

  // The plugins, as Claude Code last listed them, or none until it has.
  last() {
    return this.plugins;
  }

  // Whether Claude Code has said which it has since the app started, so that last gives those.
  hasAnswered() {
    return this.hasAnswer;
  }

  // Asks Claude Code for them again, and resolves once it has answered. When it can't say which
  // it has, as while it's being updated, those it last listed stay.
  askAgain() {
    this.asked = this.ask();
    return this.asked;
  }

  // Resolves once Claude Code has answered, or at once when it isn't being asked.
  answered() {
    return this.asked;
  }

  // Resolves once Claude Code has said which it has, or at once when it has since the app started:
  // what it's being asked again meanwhile isn't waited for. Until it has, it's asked again here, as
  // it may have been unable to say only for a moment, and this resolves whatever comes of that.
  async answeredOnce() {
    if (!this.hasAnswer) await this.asked;
    if (!this.hasAnswer) await this.askAgain();
  }

  // Asks Claude Code for them, and never rejects, as all who wait for its answer go on without it.
  private async ask() {
    try {
      const { plugins } = await this.claudePlugins.check();
      if (!plugins) return;
      this.plugins = plugins;
      this.hasAnswer = true;
    } catch (error) {
      console.error(`Couldn't ask Claude Code for its plugins: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
