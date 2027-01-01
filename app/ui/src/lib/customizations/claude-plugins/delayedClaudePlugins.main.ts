// The mock claude's plugins, for the tests of what comes of asking for them while Claude Code is
// still answering: each answer says how they were as it was asked, and comes once the test has let
// it (answer).
import { MockClaudePlugins } from './mockClaudePlugins.main.ts';

export class DelayedClaudePlugins extends MockClaudePlugins {
  // How many times it has been asked for its plugins.
  timesAsked = 0;

  private readonly firstAsked = Promise.withResolvers<void>();
  private readonly answering = Promise.withResolvers<void>();

  // Resolves once it has been asked for its plugins.
  asked() {
    return this.firstAsked.promise;
  }

  // Has it answer what it has been asked, and from now on at once.
  answer() {
    this.answering.resolve();
  }

  protected async list() {
    this.timesAsked += 1;
    const listed = await super.list();
    this.firstAsked.resolve();
    await this.answering.promise;
    return listed;
  }
}
