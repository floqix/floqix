// The permission mode claude is in now, when it says.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class PermissionModeMessageInput extends StreamMessageInput {
  readonly permissionMode: string | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.permissionMode = given.message.permissionMode;
  }
}
