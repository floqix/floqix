import type { ChatMessage } from '@/lib/bridge';
import { MessageRoles } from '@/lib/messageRoles';

// What the bar over the conversation says for each message you sent (see LastPromptBar).
export class PromptTexts {
  // The most of a message the bar holds, in characters: more than the line ever has room
  // for, and enough for its tooltip, as a message can be a long log you pasted.
  private static readonly LIMIT = 600;

  // The text of each message you sent in a conversation (messages), in order, or for files
  // sent alone their names, up to LIMIT characters.
  static of(messages: ChatMessage[]) {
    return messages.filter(MessageRoles.isUser).map((message) => {
      const sent = message.text.trim() || (message.files ?? []).map((file) => file.name).join(', ');
      return sent.length > PromptTexts.LIMIT ? `${sent.slice(0, PromptTexts.LIMIT).trimEnd()}…` : sent;
    });
  }
}
