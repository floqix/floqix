// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a skill in your list on the Skills page, whose copies are called what its folder is.
import path from 'node:path';
import type { CustomizationCopies } from '../../../../../../../host/src/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../../host/src/interfaces/FloqixFolderContents.ts';
import { Customization } from './customization.main.ts';
import { FolderFiles } from './folderFiles.main.ts';

export class SkillCustomization extends Customization {
  private readonly folder: string;

  // The skill in folder.
  constructor(folder: string) {
    super(path.basename(folder));
    this.folder = folder;
  }

  isIn({ skills }: FloqixFolderContents) {
    return skills.includes(this.name);
  }

  async copies(): Promise<CustomizationCopies> {
    return { skills: [{ name: this.name, files: await FolderFiles.read(this.folder) }], plugins: [], mcpServers: [] };
  }
}
