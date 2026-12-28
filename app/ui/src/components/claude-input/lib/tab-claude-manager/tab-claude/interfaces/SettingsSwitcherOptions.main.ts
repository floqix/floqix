import type { ModelSettings } from '../../../model-settings/modelSettings.main.ts';
import type { RootReportingHost } from './RootReportingHost.main.ts';

// What a chat's SettingsSwitcher has to know of the chat's claude, beyond what it starts with:
// the host it runs on (host), left out on the local machine; whether it goes on in a session
// that's there already (resumes), its own or the one a fork starts from; and what says which
// model, by its ID, a claude that starts there now works with, with none picked
// (startingModel; see ModelSettings.appliedModel), as only such a claude can tell what the
// environment there names. Without that, it goes by the model Claude Code's settings name.
export interface SettingsSwitcherOptions {
  host?: RootReportingHost;
  resumes?: boolean;
  startingModel?: () => ReturnType<typeof ModelSettings.appliedModel>;
}
