import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { ModelPick } from './ModelPick.ts';
import type { PickSwitch } from './PickSwitch.ts';

// What the claude of a chat says it works with (settings; see SettingsSwitcher.inUse in
// settingsSwitcher.main.ts), with the model and effort level picked that it works with
// (pick), by the names claude's --model and --effort take: those the chat's last message went
// with, or those one of claude's own commands in the chat, such as /effort max, has just
// switched it to (switched), which the chat's later messages then go with. While another
// model than claude says it works with writes Claude's answer, as once claude has fallen back
// to one, writer is that model's name, until the turn ends (see SettingsReporter in
// settingsReporter.main.ts).
export interface SettingsInUse {
  settings: ClaudeSettings;
  pick: ModelPick;
  switched?: PickSwitch;
  writer?: string;
}
