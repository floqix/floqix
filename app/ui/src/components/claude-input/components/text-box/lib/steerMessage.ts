import type { SendResult } from '@/lib/bridge';
import type { SteerableMessage } from './interfaces/SteerableMessage';

// Steering a message into the turn Claude is working on, so that Claude reads it at its
// next step. QueuedMessages steers queued messages with it, and TextBox what you've typed.
export class SteerMessage {
  // Steers a message ({ id, text, files }) into the claude run with the ID runId, the
  // turn Claude is working on (see MessageSending in messageSending.main.ts), and once
  // it's on its way hands it to onSteered, with when it went (at, a Date.now() time).
  // Resolves with {} or, when it couldn't go, such as when Claude finished first, { error
  // }.
  static async send<M extends SteerableMessage>(
    runId: string,
    message: M,
    onSteered: (message: M & { at: number }) => void,
  ): Promise<SendResult> {
    const at = Date.now();
    let result: SendResult;
    try {
      result = await window.claude.steer({ runId, messageId: message.id, prompt: message.text, files: message.files.map((file) => file.path) });
    } catch (error) {
      result = { error: error instanceof Error ? error.message : String(error) };
    }
    if (!result.error) onSteered({ ...message, at });
    return result;
  }
}
