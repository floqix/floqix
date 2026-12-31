import type { ModelPick } from '../../../../../../lib/bridge.ts';
import type { RootReportingHost } from './RootReportingHost.main.ts';

// What a chat's SettingsSwitcher has to know of the chat's claude, beyond what it starts with:
// the host it runs on (host), left out on the local machine; whether it goes on in a session
// that's there already (resumes), its own or the one a fork starts from; and what says which
// model, by its ID, and effort level a claude that starts there now works with, with a model
// picked (model) or none, but no level (starting; see ModelSettings.applied), as only such a
// claude can tell what the environment there gives. Without that, it goes by the model Claude
// Code's settings name, and the model's own default level.
export interface SettingsSwitcherOptions {
  host?: RootReportingHost;
  resumes?: boolean;
  starting?: (model?: string) => Promise<ModelPick>;
}
