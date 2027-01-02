import type { CustomizationsToLoad } from '../../../../../../../host/src/protocol/interfaces/CustomizationsToLoad.ts';
import type { FileTexts } from '../../../../../../../host/src/protocol/interfaces/FileTexts.ts';

// What claude on a host can be started with, besides its arguments (see HostClient.startClaude):
// the folder it works in (cwd); whether the app opens the pages that it opens in a browser
// (links); the files of the app's own plugin, for it to have (plugin; see AppPlugin); and what gives
// the skills, plugins and MCP servers of yours that it's to have, once their copies are on the host
// (customizations), which never rejects.
export interface HostClaudeOptions {
  cwd?: string;
  links?: boolean;
  plugin?: FileTexts;
  customizations?: () => Promise<CustomizationsToLoad>;
}
