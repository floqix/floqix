// The process to start: its name, its arguments, the folder it works in, whether the app opens
// the pages it opens in a browser, and the files of the plugin it starts with, your skills, plugins and
// MCP servers that it starts with, and the claude to run, if the app gives them. An app up to version
// 1.12.0 names copies in the project's .floqix folder in place of those.
import os from 'node:os';
import type { ClaudeProgram } from '../../../../protocol/interfaces/ClaudeProgram.ts';
import type { CopiesToLoad } from '../../../../protocol/interfaces/CopiesToLoad.ts';
import type { CustomizationsToLoad } from '../../../../protocol/interfaces/CustomizationsToLoad.ts';
import type { FileTexts } from '../../../../protocol/interfaces/FileTexts.ts';
import { RequestInput } from '../requestInput.ts';

export class StartRequestInput extends RequestInput {
  readonly cwd: string;
  readonly links: boolean;
  readonly process: string;
  readonly args: string[];
  readonly plugin?: FileTexts;
  readonly customizations?: CustomizationsToLoad;
  readonly copies?: CopiesToLoad;
  readonly claude?: ClaudeProgram;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.cwd = given.params.textIfAny('cwd') ?? os.homedir();
    this.links = given.params.flag('links');
    this.process = given.params.text('process');
    this.args = given.params.texts('args');
    this.plugin = given.params.filesIfAny('plugin');
    this.customizations = StartRequestInput.customizationsIn(given);
    this.copies = StartRequestInput.copiesIn(given);
    this.claude = given.params.claudeIfAny('claude');
  }

  private static customizationsIn({ params }: RequestInput) {
    const customizations = params.paramsIfAny('customizations');
    if (!customizations) return undefined;
    return {
      folder: customizations.folder(),
      skills: customizations.each('skills').map((skill) => skill.copyVersion()),
      plugins: customizations.each('plugins').map((plugin) => plugin.copyVersion()),
      mcpServers: customizations.each('mcpServers').map((server) => server.mcpServer()),
    };
  }

  private static copiesIn({ params }: RequestInput) {
    const copies = params.paramsIfAny('copies');
    if (!copies) return undefined;
    const named = { skills: copies.texts('skills'), plugins: copies.texts('plugins'), mcpServers: copies.texts('mcpServers') };
    return { folder: copies.folder(), app: copies.text('app'), projectId: copies.count('projectId', 1), ...named };
  }
}
