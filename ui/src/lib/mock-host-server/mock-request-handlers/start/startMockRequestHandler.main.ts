// Starts a claude that's asked about its sign-in (see MockClaudeAuth), or, while Claude Code
// isn't installed there, any claude, which then can't start. A host server from before it
// could hand on the pages claude opens leaves links out of its answer.
import type { ProcessEvent } from '../../../../../../host/src/protocol.ts';
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { FailedStartMockRequestOutput } from './failedStartMockRequestOutput.main.ts';
import { StartMockRequestInput } from './startMockRequestInput.main.ts';
import { StartMockRequestOutput } from './startMockRequestOutput.main.ts';

export class StartMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly claudes: Map<string, MockClaudeAuth>;
  private readonly tell: (event: ProcessEvent) => void;

  constructor(host: MockHost, claudes: Map<string, MockClaudeAuth>, tell: (event: ProcessEvent) => void) {
    super();
    this.host = host;
    this.claudes = claudes;
    this.tell = tell;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'start' && (this.host.install !== undefined || MockClaudeAuth.takes(given.params.args ?? []));
  }

  handle(given: MockRequestInput) {
    const { process, args, links } = new StartMockRequestInput(given);
    if (this.host.install) return new FailedStartMockRequestOutput(process, this.tell);
    const claude = new MockClaudeAuth(process, this.host, this.tell);
    this.claudes.set(process, claude);
    return new StartMockRequestOutput(claude, args, links && !this.host.old);
  }
}
