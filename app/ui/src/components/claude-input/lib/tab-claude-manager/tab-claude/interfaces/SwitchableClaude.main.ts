import type { SettingsReportingClaude } from '../../../interfaces/SettingsReportingClaude.main.ts';

// A claude whose permission mode, model and effort level can be switched as it runs (see
// ClaudeClient): what a chat's SettingsSwitcher has it do, with reading the settings it
// works with (see SettingsReportingClaude).
export interface SwitchableClaude extends SettingsReportingClaude {
  // Switches claude to the permission mode mode, as claude names it, and resolves with why
  // it couldn't, if it couldn't.
  setPermissionMode(mode: string): Promise<string | undefined>;

  // Switches claude to model, by its name or alias, or to its own default with 'default',
  // and resolves with why it couldn't, if it couldn't.
  setModel(model: string): Promise<string | undefined>;

  // Changes settings while claude runs, as its --settings flag gives them, and resolves
  // with why it couldn't, if it couldn't.
  applyFlagSettings(settings: object): Promise<string | undefined>;
}
