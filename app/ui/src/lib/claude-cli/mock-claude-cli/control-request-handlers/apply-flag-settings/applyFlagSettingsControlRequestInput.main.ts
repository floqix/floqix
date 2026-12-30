// The settings to change as the mock claude runs, as claude's --settings flag gives them:
// whether they set the effort level (setsEffort), and to which (effortLevel), left out to go
// to the model's own default, which the app asks for with null; and what they set
// CLAUDE_CODE_EFFORT_LEVEL to (effortVariable), left out when they don't set it.
import { ControlRequestInput } from '../controlRequestInput.main.ts';

export class ApplyFlagSettingsControlRequestInput extends ControlRequestInput {
  readonly setsEffort: boolean;
  readonly effortLevel?: string;
  readonly effortVariable?: string;

  constructor(given: ControlRequestInput) {
    super(given.id, given.request);
    const settings = given.request.settings ?? {};
    this.setsEffort = 'effortLevel' in settings;
    if (typeof settings.effortLevel === 'string') this.effortLevel = settings.effortLevel;
    this.effortVariable = settings.env?.CLAUDE_CODE_EFFORT_LEVEL;
  }
}
