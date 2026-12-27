import type { InitializeReply } from './InitializeReply.main.ts';
import type { McpStatusReply } from './McpStatusReply.main.ts';
import type { PluginsReply } from './PluginsReply.main.ts';
import type { RewindReply } from './RewindReply.main.ts';
import type { SettingsReply } from './SettingsReply.main.ts';
import type { SkillsReply } from './SkillsReply.main.ts';
import type { TaskOutputReply } from './TaskOutputReply.main.ts';
import type { UsageReply } from './UsageReply.main.ts';

// What claude answers to a control request of the app's, without the request's ID (see
// ControlResponse): whether it did as asked (subtype 'success') or not ('error', saying why in
// error), and what it says back (response), which depends on the request: the settings it
// applies (see SettingsReply), the models it offers and the commands it has (see
// InitializeReply), its MCP servers (see McpStatusReply), its plugins (see PluginsReply), its
// skills (see SkillsReply), how much of your plan is used (see UsageReply), the end of a
// command's output (see TaskOutputReply), or what came of restoring files (see RewindReply).
export interface ControlResponseContent {
  subtype?: string;
  error?: string;
  response?: SettingsReply & InitializeReply & McpStatusReply & PluginsReply & SkillsReply & UsageReply & TaskOutputReply & RewindReply;
}
