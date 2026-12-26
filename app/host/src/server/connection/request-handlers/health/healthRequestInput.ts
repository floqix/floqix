// Whether to run the health checks first, and the claude they check, if the app gives it.
import type { ClaudeProgram } from '../../../../interfaces/ClaudeProgram.ts';
import { RequestInput } from '../requestInput.ts';

export class HealthRequestInput extends RequestInput {
  readonly now: boolean;
  readonly claude: ClaudeProgram | undefined;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.now = given.params.flag('now');
    this.claude = given.params.claudeIfAny('claude');
  }
}
