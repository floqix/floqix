// Takes in claude's status, which it prints as its permission mode changes.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { PermissionModeMessageInput } from './permissionModeMessageInput.main.ts';

export class PermissionModeMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('status');
  }

  handle(given: StreamMessageInput) {
    const input = new PermissionModeMessageInput(given);
    this.listener.permissionModeChanged?.(input.permissionMode);
  }
}
