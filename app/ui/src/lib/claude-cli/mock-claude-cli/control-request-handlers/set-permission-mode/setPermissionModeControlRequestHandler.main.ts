// Switches permission modes, and says so.
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';
import { SetPermissionModeControlRequestInput } from './setPermissionModeControlRequestInput.main.ts';

export class SetPermissionModeControlRequestHandler extends ControlRequestHandler {
  private readonly setMode: (mode: string | undefined) => string;

  constructor(setMode: (mode: string | undefined) => string) {
    super();
    this.setMode = setMode;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'set_permission_mode';
  }

  handle(given: ControlRequestInput) {
    const mode = this.setMode(new SetPermissionModeControlRequestInput(given).mode);
    return new ControlRequestOutput({ mode }, [{ type: 'system', subtype: 'status', status: null, permissionMode: mode }]);
  }
}
