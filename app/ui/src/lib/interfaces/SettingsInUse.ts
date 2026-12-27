import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { ModelPick } from './ModelPick.ts';

// What the claude of a chat says it works with (settings; see SettingsSwitcher.inUse in
// settingsSwitcher.main.ts), with the model and effort level picked that it works with
// (pick): those the chat's last message went with, or those one of claude's own commands in
// the chat switched it to, such as /effort max, by the names claude's --model and --effort
// take. A switch has an ID of its own (switchId), for the chat's text box to take its pick
// for the chat's later messages, once.
export interface SettingsInUse {
  settings: ClaudeSettings;
  pick: ModelPick;
  switchId?: string;
}
