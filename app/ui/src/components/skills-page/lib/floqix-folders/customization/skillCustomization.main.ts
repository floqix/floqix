// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a skill in your list on the Skills page, whose copies are called what its folder is.
import path from 'node:path';
import { FloqixFolder } from '../../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { CustomizationCopies } from '../../../../../../../host/src/protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../../host/src/protocol/interfaces/FloqixFolderContents.ts';
import { CustomizationIds } from '../../../../../lib/customizationIds.ts';
import { Customization } from './customization.main.ts';

export class SkillCustomization extends Customization {
  private readonly folder: string;

  // The skill in folder.
  constructor(folder: string) {
    super(CustomizationIds.ofSkill(folder), path.basename(folder));
    this.folder = folder;
  }

  isIn({ skills }: FloqixFolderContents) {
    return skills.includes(this.name);
  }

  async copies(): Promise<CustomizationCopies> {
    return { skills: [{ name: this.name, files: await FloqixFolder.filesIn(this.folder) }], plugins: [], mcpServers: [] };
  }
}
