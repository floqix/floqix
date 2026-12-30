// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: something you've added to Claude, which Floqix copies to each of your projects (see
// FloqixFolders): a skill (SkillCustomization), a plugin (PluginCustomization) or an MCP server
// (McpServerCustomization), as it is now.
import { FloqixFolder } from '../../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { CustomizationCopies } from '../../../../../../../host/src/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../../host/src/interfaces/FloqixFolderContents.ts';
import type { FoundCopy } from '../../../../../../../host/src/interfaces/FoundCopy.ts';
import { CopyStates } from '../../copy-state/copyStates.ts';

export abstract class Customization {
  // Its ID, which each of its copies has too (see CustomizationIds).
  readonly id: string;
  // What its copy is called in a project's .floqix folder.
  readonly name: string;
  // Its hash, once that has been asked for (see hash).
  private hashed?: Promise<string>;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }

  // Whether a .floqix folder that has contents has a copy of it.
  abstract isIn(contents: FloqixFolderContents): boolean;

  // A copy of it as it is now. Rejects when it can't be copied, with why.
  abstract copies(): Promise<CustomizationCopies>;

  // Whether Claude Code on the local machine loads it, which it does unless you've disabled it for
  // every session there, as you can a plugin.
  isEnabled() {
    return true;
  }

  // How a project's copy of it is, as it was found there (found), or with none found there. Rejects
  // when it can't be copied, with why, as there's then nothing to compare it with.
  async stateOf(found?: FoundCopy) {
    const hash = await this.hash();
    if (!found) return CopyStates.MISSING;
    if (found.hash === hash) return CopyStates.SYNCED;
    if (found.edited === undefined) return CopyStates.DIFFERENT;
    return found.edited ? CopyStates.EDITED : CopyStates.OLDER;
  }

  // The hash of what a copy of it would hold, worked out once, as the copies in every project are
  // compared with it.
  private hash() {
    this.hashed ??= this.copies().then((copies) => {
      const [hash] = FloqixFolder.hashesOf(copies).values();
      return hash;
    });
    return this.hashed;
  }
}
