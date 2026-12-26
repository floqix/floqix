import type { InitializeReply } from './InitializeReply.main.ts';
import type { McpStatusReply } from './McpStatusReply.main.ts';
import type { PluginsReply } from './PluginsReply.main.ts';
import type { SettingsReply } from './SettingsReply.main.ts';
import type { TaskOutputReply } from './TaskOutputReply.main.ts';

// claude's answer to a control request of the app's, by the request's ID (request_id):
// whether it did as asked (subtype 'success') or not ('error', saying why in error), and
// what it says back (response), which depends on the request: the settings it applies
// (see ModelSettings.REQUEST), the models it offers and the commands it has (see
// InitializeReply), its MCP servers (see McpStatusReply), its plugins (see PluginsReply), or
// the end of a command's output (see TaskOutputReply).
export interface ControlResponse {
  subtype?: string;
  request_id?: string;
  error?: string;
  response?: SettingsReply & InitializeReply & McpStatusReply & PluginsReply & TaskOutputReply;
}
