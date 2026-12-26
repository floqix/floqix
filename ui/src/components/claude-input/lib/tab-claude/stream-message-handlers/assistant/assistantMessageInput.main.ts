// Whether Claude wrote the message, rather than claude in its place, as it does when a request
// to the API has failed for good, and the error it failed with, if so.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class AssistantMessageInput extends StreamMessageInput {
  readonly byClaude: boolean;
  readonly error: string | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    const { message, error } = given.message;
    // A message no model wrote names a placeholder in place of one, such as <synthetic>.
    this.byClaude = typeof message?.model === 'string' && !message.model.startsWith('<');
    this.error = typeof error === 'string' ? error : undefined;
  }
}
