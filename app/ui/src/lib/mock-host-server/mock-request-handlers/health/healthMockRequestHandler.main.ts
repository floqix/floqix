// Says how the mock host is, as the health checks of a host server would find it: nothing is
// wrong there but that Claude can't work until Claude Code is installed and Claude is signed
// in, or while claude there can't reach Anthropic.
import type { Requests } from '../../../../../../host/src/interfaces/Requests.ts';
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class HealthMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'health' && !this.host.old;
  }

  handle() {
    const claudeWorks = this.host.install === undefined && this.host.account.isSignedIn() && !this.host.noInternet;
    const result: Requests['health']['result'] = { report: { failed: claudeWorks ? [] : ['claude'], secondsAgo: 0 } };
    return new MockRequestOutput({ result });
  }
}
