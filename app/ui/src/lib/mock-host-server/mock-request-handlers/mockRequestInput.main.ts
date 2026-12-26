// A request the app sends a mock host server, as every handler of one gets it, with the
// claude it's for, when one with the name it gives runs there. Each request's own input
// extends it with that request's params.
import type { MockRequest } from '../interfaces/MockRequest.main.ts';
import type { MockHostClaude } from '../mockHostClaude.main.ts';

// A request for a claude that runs there.
export type MockClaudeRequestInput = MockRequestInput & { readonly claude: MockHostClaude };

export class MockRequestInput {
  readonly method: string;
  readonly params: MockRequest['params'];
  readonly claude: MockHostClaude | undefined;

  constructor(method: string, params: MockRequest['params'], claude: MockHostClaude | undefined) {
    this.method = method;
    this.params = params;
    this.claude = claude;
  }
}
