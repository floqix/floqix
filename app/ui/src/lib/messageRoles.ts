import type { ChatMessage, ClaudeMessage, ErrorMessage, StoppedMessage, UserMessage } from './bridge.ts';

// Tells the messages of a chat's conversation apart by who they're from (see
// ChatMessage): one you sent, Claude's reply, what went wrong, and where you stopped
// Claude.
export class MessageRoles {
  // Whether message is one you sent.
  static isUser(message: ChatMessage): message is UserMessage {
    return message.role === 'user';
  }

  // Whether message is Claude's reply.
  static isClaude(message: ChatMessage): message is ClaudeMessage {
    return message.role === 'claude';
  }

  // Whether message says what went wrong in place of a reply.
  static isError(message: ChatMessage): message is ErrorMessage {
    return message.role === 'error';
  }

  // Whether message is where you stopped Claude before it answered.
  static isStopped(message: ChatMessage): message is StoppedMessage {
    return message.role === 'stopped';
  }
}
