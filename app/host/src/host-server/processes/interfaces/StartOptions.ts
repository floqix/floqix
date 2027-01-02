import type { ClaudeProgram } from '../../../protocol/interfaces/ClaudeProgram.ts';
import type { CopiesToLoad } from '../../../protocol/interfaces/CopiesToLoad.ts';
import type { CustomizationsToLoad } from '../../../protocol/interfaces/CustomizationsToLoad.ts';
import type { FileTexts } from '../../../protocol/interfaces/FileTexts.ts';

// What a claude can be started with beside its arguments and its folder (see Processes.start).
export interface StartOptions {
  // Whether the app opens the pages that it opens in a browser.
  links?: boolean;
  // The files of the app's own plugin.
  plugin?: FileTexts;
  // Your skills, plugins and MCP servers that it's to load.
  customizations?: CustomizationsToLoad;
  // The copies in its project's .floqix folder that it's to load, which an app up to version 1.12.0
  // names.
  copies?: CopiesToLoad;
  // The claude to run, in place of the server's own.
  claude?: ClaudeProgram;
}
