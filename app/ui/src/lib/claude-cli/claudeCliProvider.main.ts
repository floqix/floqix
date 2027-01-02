// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: gives the app each claude that it works with: the one that's installed, on a host or
// on the local machine, or in an app started with --mock-claude, a mock of it that calls no
// model, so the chats can be tried and checked at no cost. Only the chats' claude is mocked: what
// the app asks a claude for outside them still goes to the one that's installed, but for the
// models that a test has the mock offer.
import { AppFlags } from '../app-flags/appFlags.main.ts';
import type { HostClaudeOptions } from '../host-clients/host-client/host-claude-cli/interfaces/HostClaudeOptions.main.ts';
import type { HostClaudeProgress } from '../host-clients/host-client/host-claude-cli/interfaces/HostClaudeProgress.main.ts';
import type { HostClient } from '../host-clients/host-client/hostClient.main.ts';
import { MockHosts } from '../mock-hosts/mockHosts.main.ts';
import { ChildProcessClaudeCli } from './childProcessClaudeCli.main.ts';
import type { ClaudeCli } from './claudeCli.main.ts';
import { MockClaudeCliFeeder } from './mock-claude-cli/mockClaudeCliFeeder.main.ts';
import { MockClaudeCli } from './mock-claude-cli/mockClaudeCli.main.ts';

export class ClaudeCliProvider {
  // A claude started with args and options on host, or for a session on the local machine, on the
  // client of that, for a chat to work with, or to be asked what a chat's would have. purpose
  // names its process there (see HostClient.startClaude).
  //
  // With --mock-claude, it's the mock, which on a mock host answers only once Claude is signed in
  // there. On a mock host without Claude Code, there's no claude to mock, so its host server is
  // asked for one, and says so, as a real one does.
  static forSession(host: HostClient, purpose: string, args: string[], options: HostClaudeOptions = {}): ClaudeCli {
    const mockHost = AppFlags.MOCK_HOSTS.isGiven() ? host.host.reach : undefined;
    const isInstalled = mockHost === undefined || MockHosts.hasClaudeCode(mockHost);
    if (!AppFlags.MOCK_CLAUDE.isGiven() || !isInstalled) return host.startClaude(purpose, args, options);
    const account = mockHost === undefined ? undefined : MockHosts.accountOf(mockHost);
    return new MockClaudeCli(args, options.cwd, MockClaudeCliFeeder.script(), account);
  }

  // The claude that the app left at work on host when it last quit, which had got as far as left
  // says. That's never the mock, which runs in the app itself and ends with it.
  static leftRunning(host: HostClient, left: HostClaudeProgress): ClaudeCli {
    return host.takeUpClaude(left);
  }

  // A claude started with args only to say which models it offers and what Claude Code's settings
  // give, in the folder cwd, on host, or without one, on the local machine, where the app runs it
  // itself. With --mock-claude, it's the mock only when a test has that offer models (see
  // MockClaudeCliFeeder), and otherwise the one that's installed all the same, so on a mock host,
  // which has no other, it says nothing.
  static forModels(args: string[], cwd?: string, host?: HostClient): ClaudeCli {
    if (!MockClaudeCliFeeder.offersModels()) return host ? host.startClaude('models', args, { cwd }) : new ChildProcessClaudeCli(args, cwd);
    return host ? ClaudeCliProvider.forSession(host, 'models', args, { cwd }) : new MockClaudeCli(args, cwd, MockClaudeCliFeeder.script());
  }

  // A claude started with args and options on host, to sign Claude in there, or to say whether it
  // is. purpose names its process there. It's the host's own with --mock-claude too, as a mock
  // host has a claude for this itself (see MockHostClaude).
  static forSignIn(host: HostClient, purpose: string, args: string[], options: HostClaudeOptions = {}): ClaudeCli {
    return host.startClaude(purpose, args, options);
  }

  // A claude started with args on the local machine, in the folder cwd, which the app runs itself,
  // for what it asks claude outside the chats, such as to restore the files as a chat rolls back.
  // It's the one that's installed with --mock-claude too, as the mock changes no files that it
  // could restore.
  static onLocalMachine(args: string[], cwd?: string): ClaudeCli {
    return new ChildProcessClaudeCli(args, cwd);
  }
}
