import type { Chat, ChatMessage } from '../../../lib/bridge.ts';

// The conversation a fork starts from (see ClaudeInput's onFork).
export class ForkedChat {
  // The conversation forked at the reply at index in messages, or undefined where it can't
  // be: the messages up to and including the reply, whose session starts from this one's as
  // it was at the reply (forkFrom). It takes this one's context reading (context) too when
  // nothing has answered since the reply, as the reading is then the reply's, and the skills
  // installed in its session (skills), which the fork has too.
  static at(messages: ChatMessage[], index: number, { context, skills }: { context: Chat['context']; skills: string[] }): Chat | undefined {
    const reply = messages[index];
    if (!reply?.forkPoint) return undefined;
    const answeredSince = messages.slice(index + 1).some((message) => message.role !== 'user');
    return {
      messages: messages.slice(0, index + 1),
      sessionId: null,
      forkFrom: reply.forkPoint,
      context: answeredSince ? undefined : context,
      ...(skills.length > 0 ? { skills } : {}),
    };
  }
}
