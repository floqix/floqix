// The version that the mock host's host server has updated itself to, once it has installed it,
// or why it couldn't.
import type { MockAnswer } from '../MockAnswer.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class UpdateMockRequestOutput extends MockRequestOutput {
  readonly later: Promise<MockAnswer>;

  constructor(later: Promise<MockAnswer>) {
    super();
    this.later = later;
  }
}
