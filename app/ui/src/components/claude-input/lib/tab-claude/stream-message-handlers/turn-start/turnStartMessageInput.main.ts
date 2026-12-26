// The model claude works with in the turn, and its permission mode.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class TurnStartMessageInput extends StreamMessageInput {
  readonly model: string | undefined;
  readonly permissionMode: string | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.model = given.message.model;
    this.permissionMode = given.message.permissionMode;
  }
}
