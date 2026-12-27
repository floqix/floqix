// The settings to change as the mock claude runs, as claude's --settings flag gives them:
// whether they set the effort level (setsEffort), and to which (effortLevel), left out to go
// back to the one Claude Code's settings give, which the app asks for with null.
import { ControlRequestInput } from '../controlRequestInput.main.ts';

export class ApplyFlagSettingsControlRequestInput extends ControlRequestInput {
  readonly setsEffort: boolean;
  readonly effortLevel?: string;

  constructor(given: ControlRequestInput) {
    super(given.id, given.request);
    const settings = given.request.settings ?? {};
    this.setsEffort = 'effortLevel' in settings;
    if (typeof settings.effortLevel === 'string') this.effortLevel = settings.effortLevel;
  }
}
