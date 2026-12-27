// The process to start: its name, its arguments, the folder it works in, whether the app opens
// the pages it opens in a browser, and the files of the plugin it starts with and the claude to
// run, if the app gives them.
import os from 'node:os';
import type { ClaudeProgram } from '../../../../interfaces/ClaudeProgram.ts';
import type { PluginFiles } from '../../../../interfaces/PluginFiles.ts';
import { RequestInput } from '../requestInput.ts';

export class StartRequestInput extends RequestInput {
  readonly cwd: string;
  readonly links: boolean;
  readonly process: string;
  readonly args: string[];
  readonly plugin: PluginFiles | undefined;
  readonly claude: ClaudeProgram | undefined;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.cwd = given.params.textIfAny('cwd') ?? os.homedir();
    this.links = given.params.flag('links');
    this.process = given.params.text('process');
    this.args = given.params.texts('args');
    this.plugin = given.params.filesIfAny('plugin');
    this.claude = given.params.claudeIfAny('claude');
  }
}
