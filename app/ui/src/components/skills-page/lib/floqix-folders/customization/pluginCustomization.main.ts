// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a plugin you've installed in Claude Code, whose copies are called by its ID.
import { FloqixFolder } from '../../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { CustomizationCopies } from '../../../../../../../host/src/protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../../host/src/protocol/interfaces/FloqixFolderContents.ts';
import type { Plugin } from '../../../../../lib/bridge.ts';
import { CustomizationIds } from '../../../../../lib/customizationIds.ts';
import { Customization } from './customization.main.ts';

export class PluginCustomization extends Customization {
  private readonly folder: string;
  private readonly enabled: boolean;

  // The plugin with the ID id, installed in folder, and whether it's enabled in Claude Code.
  constructor(id: string, folder: string, enabled = true) {
    super(CustomizationIds.ofPlugin(id), id);
    this.folder = folder;
    this.enabled = enabled;
  }

  // Those of plugins that you've installed yourself, enabled or not: neither one built into
  // Claude Code, which has no folder, nor one your organization manages.
  static installedByYou(plugins: Plugin[]) {
    return plugins.flatMap(({ id, folder, enabled, builtIn, scope }) =>
      folder === undefined || builtIn || scope === 'managed' ? [] : [new PluginCustomization(id, folder, enabled)],
    );
  }

  isIn({ plugins }: FloqixFolderContents) {
    return plugins.includes(this.name);
  }

  override isEnabled() {
    return this.enabled;
  }

  async copies(): Promise<CustomizationCopies> {
    return { skills: [], plugins: [{ name: this.name, files: await FloqixFolder.filesIn(this.folder) }], mcpServers: [] };
  }
}
