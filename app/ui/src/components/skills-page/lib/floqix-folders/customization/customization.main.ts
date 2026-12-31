// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: something you've added to Claude, which Floqix copies to each of your projects (see
// FloqixFolders): a skill (SkillCustomization), a plugin (PluginCustomization) or an MCP server
// (McpServerCustomization).
import type { CustomizationCopies } from '../../../../../../../host/src/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../../host/src/interfaces/FloqixFolderContents.ts';

export abstract class Customization {
  // What its copy is called in a project's .floqix folder.
  readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  // Whether a .floqix folder that has contents has a copy of it.
  abstract isIn(contents: FloqixFolderContents): boolean;

  // A copy of it as it is now. Rejects when it can't be copied, with why.
  abstract copies(): Promise<CustomizationCopies>;
}
