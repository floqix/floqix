// What SettingsSwitcher has a chat's claude do: ClaudeClient's methods for switching its
// permission mode, model and effort level, and for reading its settings.
import type { ClaudeClient } from '../../../../../../lib/claude-client/claudeClient.main.ts';

export interface SwitchableClaude {
  setPermissionMode(mode: string): ReturnType<ClaudeClient['setPermissionMode']>;
  setModel(model: string): ReturnType<ClaudeClient['setModel']>;
  applyFlagSettings(settings: object): ReturnType<ClaudeClient['applyFlagSettings']>;
  settings(): ReturnType<ClaudeClient['settings']>;
}
