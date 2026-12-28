// Switches the model the mock claude applies, and says which it is now, by its ID, as claude
// does.
import type { MockModelSettings } from '../../mockModelSettings.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';
import { SetModelControlRequestInput } from './setModelControlRequestInput.main.ts';

export class SetModelControlRequestHandler extends ControlRequestHandler {
  private readonly settings: MockModelSettings;

  constructor(settings: MockModelSettings) {
    super();
    this.settings = settings;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'set_model';
  }

  handle(given: ControlRequestInput) {
    const { model } = new SetModelControlRequestInput(given);
    return new ControlRequestOutput({ model: this.settings.setModel(model ?? 'default') });
  }
}
