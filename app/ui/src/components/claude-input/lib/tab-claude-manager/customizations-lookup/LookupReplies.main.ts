import type { ClaudeMcpServer } from '../../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import type { PluginsReply } from '../../../../../lib/claude-client/interfaces/PluginsReply.main.ts';
import type { SettingsReply } from '../../../../../lib/claude-client/interfaces/SettingsReply.main.ts';

// What a claude started to say what it has says besides what it does as it initializes (see
// CustomizationsLookup), each left out when it couldn't say.
export interface LookupReplies {
  settings?: SettingsReply;
  mcpServers?: ClaudeMcpServer[];
  // The plugins that loaded.
  loaded?: PluginsReply;
}
