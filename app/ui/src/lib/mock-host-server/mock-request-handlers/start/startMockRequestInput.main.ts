// The claude to start: its name, its arguments, and whether the app opens the pages it opens in
// a browser.
import { MockRequestInput } from '../mockRequestInput.main.ts';

export class StartMockRequestInput extends MockRequestInput {
  readonly process: string;
  readonly args: string[];
  readonly links: boolean;

  constructor(given: MockRequestInput) {
    super(given.method, given.params, given.claude);
    this.process = given.params.process ?? '';
    this.args = given.params.args ?? [];
    this.links = given.params.links ?? false;
  }
}
