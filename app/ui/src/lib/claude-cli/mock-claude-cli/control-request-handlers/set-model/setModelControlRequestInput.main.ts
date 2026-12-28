// The model to switch to, by its name or alias, as claude's set_model takes it.
import { ControlRequestInput } from '../controlRequestInput.main.ts';

export class SetModelControlRequestInput extends ControlRequestInput {
  readonly model?: string;

  constructor(given: ControlRequestInput) {
    super(given.id, given.request);
    const { model } = given.request;
    if (typeof model === 'string') this.model = model;
  }
}
