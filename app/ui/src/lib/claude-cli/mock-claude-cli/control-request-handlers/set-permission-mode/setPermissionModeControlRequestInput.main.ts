// The permission mode to switch to, as claude names it.
import { ControlRequestInput } from '../controlRequestInput.main.ts';

export class SetPermissionModeControlRequestInput extends ControlRequestInput {
  readonly mode: string | undefined;

  constructor(given: ControlRequestInput) {
    super(given.id, given.request);
    this.mode = given.request.mode;
  }
}
