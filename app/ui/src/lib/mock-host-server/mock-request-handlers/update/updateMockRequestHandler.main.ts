// Updates the mock host's host server to the latest version, where it can update itself (see
// update in MockHost), and answers once it has installed it, or with why it couldn't.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { UpdateMockRequestOutput } from './updateMockRequestOutput.main.ts';

export class UpdateMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'update' && this.host.update !== undefined;
  }

  handle() {
    return new UpdateMockRequestOutput(this.install());
  }

  private async install() {
    try {
      return { result: { version: await this.host.update?.() } };
    } catch (error) {
      return { error: { message: error instanceof Error ? error.message : String(error) } };
    }
  }
}
