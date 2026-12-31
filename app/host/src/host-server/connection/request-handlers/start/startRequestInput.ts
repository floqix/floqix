// The process to start: its name, its arguments, the folder it works in, whether the app opens
// the pages it opens in a browser, and the files of the plugin it starts with, the copies in its
// project's .floqix folder that it starts with, and the claude to run, if the app gives them.
import os from 'node:os';
import type { ClaudeProgram } from '../../../../protocol/interfaces/ClaudeProgram.ts';
import type { CopiesToLoad } from '../../../../protocol/interfaces/CopiesToLoad.ts';
import type { FileTexts } from '../../../../protocol/interfaces/FileTexts.ts';
import { RequestInput } from '../requestInput.ts';

export class StartRequestInput extends RequestInput {
  readonly cwd: string;
  readonly links: boolean;
  readonly process: string;
  readonly args: string[];
  readonly plugin?: FileTexts;
  readonly copies?: CopiesToLoad;
  readonly claude?: ClaudeProgram;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.cwd = given.params.textIfAny('cwd') ?? os.homedir();
    this.links = given.params.flag('links');
    this.process = given.params.text('process');
    this.args = given.params.texts('args');
    this.plugin = given.params.filesIfAny('plugin');
    this.copies = StartRequestInput.copiesIn(given);
    this.claude = given.params.claudeIfAny('claude');
  }

  private static copiesIn({ params }: RequestInput) {
    const copies = params.paramsIfAny('copies');
    if (!copies) return undefined;
    const named = { skills: copies.texts('skills'), plugins: copies.texts('plugins'), mcpServers: copies.texts('mcpServers') };
    return { folder: copies.folder(), app: copies.text('app'), projectId: copies.count('projectId', 1), ...named };
  }
}
