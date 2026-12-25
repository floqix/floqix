// Answers with the settings the mock claude applies: its model and its effort level.
import { RecordedTurns } from '../../recordedTurns.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';

export class GetSettingsControlRequestHandler extends ControlRequestHandler {
  private readonly effort: string;

  constructor(effort: string) {
    super();
    this.effort = effort;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'get_settings';
  }

  handle() {
    return new ControlRequestOutput({ applied: { model: RecordedTurns.MODEL, effort: this.effort } });
  }
}
