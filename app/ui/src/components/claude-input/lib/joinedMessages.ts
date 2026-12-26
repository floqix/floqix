// Its imports come by their path rather than through @/, and with their extension, so the
// tests that load it, which Node runs, can.
import type { SentFile } from '../../../lib/interfaces/SentFile.ts';

// Several messages you've sent, or that wait to go, as one: their texts one after another, with
// a blank line between, and all their files.
export class JoinedMessages {
  static of(messages: { text: string; files?: SentFile[] }[]) {
    return {
      text: messages.map((message) => message.text).filter((text) => text !== '').join('\n\n'),
      files: messages.flatMap((message) => message.files ?? []),
    };
  }
}
