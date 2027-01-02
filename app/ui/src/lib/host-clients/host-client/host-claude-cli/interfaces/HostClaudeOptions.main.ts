import type { CopiesToLoad } from '../../../../../../../host/src/protocol/interfaces/CopiesToLoad.ts';
import type { FileTexts } from '../../../../../../../host/src/protocol/interfaces/FileTexts.ts';

// What claude on a host can be started with, besides its arguments (see HostClient.startClaude):
// the folder it works in (cwd); whether the app opens the pages that it opens in a browser
// (links); the files of the app's own plugin, for it to have (plugin; see AppPlugin); and what
// gives the copies in its project's .floqix folder that it's to have, once they're there (copies).
export interface HostClaudeOptions {
  cwd?: string;
  links?: boolean;
  plugin?: FileTexts;
  copies?: () => Promise<CopiesToLoad>;
}
