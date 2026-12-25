// The process to start: its name, its arguments, the folder it works in, and whether the app
// opens the pages it opens in a browser.
import os from 'node:os';
import { RequestInput } from '../requestInput.ts';

export class StartRequestInput extends RequestInput {
  readonly cwd: string;
  readonly links: boolean;
  readonly process: string;
  readonly args: string[];

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.cwd = given.params.textIfAny('cwd') ?? os.homedir();
    this.links = given.params.flag('links');
    this.process = given.params.text('process');
    this.args = given.params.texts('args');
  }
}
