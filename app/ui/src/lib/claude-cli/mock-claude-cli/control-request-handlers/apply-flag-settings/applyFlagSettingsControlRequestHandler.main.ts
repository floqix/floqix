// Changes the settings the mock claude runs with, as claude does: of those the app changes, only
// the effort level, and the environment variable that sets it.
import type { MockModelSettings } from '../../mockModelSettings.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';
import { ApplyFlagSettingsControlRequestInput } from './applyFlagSettingsControlRequestInput.main.ts';

export class ApplyFlagSettingsControlRequestHandler extends ControlRequestHandler {
  private readonly settings: MockModelSettings;

  constructor(settings: MockModelSettings) {
    super();
    this.settings = settings;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'apply_flag_settings';
  }

  handle(given: ControlRequestInput) {
    const { setsEffort, effortLevel, effortVariable } = new ApplyFlagSettingsControlRequestInput(given);
    if (effortVariable !== undefined) this.settings.setEffortVariable(effortVariable);
    if (setsEffort) this.settings.setEffort(effortLevel);
    return new ControlRequestOutput({});
  }
}
