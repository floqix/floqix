// Starts a claude that's asked about its sign-in (see MockClaudeAuth) or its plan's usage (see
// MockClaudeUsage), each of which crashes instead where claude does (see MockCrashingClaude),
// or, while Claude Code isn't installed there, any claude, which then can't start. A host server
// from before it could hand on the pages claude opens leaves links out of its answer.
import type { ProcessEvent } from '../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockClaudeAuth } from '../../mock-host-claude/mockClaudeAuth.main.ts';
import { MockClaudeUsage } from '../../mock-host-claude/mockClaudeUsage.main.ts';
import { MockCrashingClaude } from '../../mock-host-claude/mockCrashingClaude.main.ts';
import type { MockHostClaude } from '../../mock-host-claude/mockHostClaude.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { FailedStartMockRequestOutput } from './failedStartMockRequestOutput.main.ts';
import { StartMockRequestInput } from './startMockRequestInput.main.ts';
import { StartMockRequestOutput } from './startMockRequestOutput.main.ts';

export class StartMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly claudes: Map<string, MockHostClaude>;
  private readonly tell: (event: ProcessEvent) => void;

  constructor(host: MockHost, claudes: Map<string, MockHostClaude>, tell: (event: ProcessEvent) => void) {
    super();
    this.host = host;
    this.claudes = claudes;
    this.tell = tell;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    const args = given.params.args ?? [];
    return given.method === 'start' && (this.host.install !== undefined || MockClaudeAuth.takes(args) || MockClaudeUsage.takes(args));
  }

  handle(given: MockRequestInput) {
    const { process, args, links } = new StartMockRequestInput(given);
    if (this.host.install) return new FailedStartMockRequestOutput(process, this.tell);
    const claude = this.claudeFor(process, args);
    this.claudes.set(process, claude);
    return new StartMockRequestOutput(claude, args, links && !this.host.old);
  }

  // The claude asked for with args, as the process named process.
  private claudeFor(process: string, args: string[]) {
    if (this.host.crashing) return new MockCrashingClaude(process, this.host, this.tell);
    return MockClaudeAuth.takes(args) ? new MockClaudeAuth(process, this.host, this.tell) : new MockClaudeUsage(process, this.host, this.tell);
  }
}
