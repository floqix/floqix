// Its imports come by their path rather than through @/, and with their extension, so the
// tests beside this file, which Node runs, can load it.
import type { Answer, ChatMessage } from '../../../lib/bridge.ts';
import type { UserMessageContent } from '../../../lib/interfaces/UserMessageContent.ts';

// What a chat's conversation becomes as claude's answers come into it (see take in
// ClaudeInput.tsx), and how the chat shows it while a message of yours waits.
export class Conversation {
  // The conversation (messages) with an answer in it (see message), once, however many
  // times the answer comes. One that isn't its run's last (final) came before the
  // messages steered into Claude's turn that it names (untaken), which Claude answers
  // next: it goes above them.
  static withAnswer(messages: ChatMessage[], answer: Answer): ChatMessage[] {
    if (messages.some((message) => message.answerId === answer.id)) return messages;
    const later: ChatMessage[] = answer.final
      ? []
      : messages.filter((message) => message.steerId !== undefined && answer.untaken?.includes(message.steerId));
    return [...messages.filter((message) => !later.includes(message)), Conversation.message(answer), ...later];
  }

  // The conversation (messages) with each of answers in it that it doesn't leave out, in the
  // order they came.
  static withAnswers(messages: ChatMessage[], answers: Answer[]): ChatMessage[] {
    return answers.filter((answer) => !Conversation.leavesOut(answer)).reduce((before, answer) => Conversation.withAnswer(before, answer), messages);
  }

  // The conversation (messages) as the chat shows it while a message (message) is in line to
  // go to Claude (see NextMessage), as one that waits for the session's turn to run is: with
  // the message at its end, where it stays once it goes. One sent before the chat opened, at
  // openedAt (a Date.now() time), is drawn in place, as the rest of the conversation is.
  static withWaiting(messages: ChatMessage[], message: UserMessageContent, openedAt: number): ChatMessage[] {
    return [...messages, { ...message, role: 'user', ...(message.at < openedAt ? { restored: true } : {}) }];
  }

  // Whether the conversation leaves an answer out: one that isn't its run's last, with
  // nothing in it and no steps, such as one to a background task's note that claude reads
  // before the prompt when a session resumes, unless it says you stopped Claude.
  static leavesOut(answer: Answer) {
    return !answer.final && !answer.error && !answer.stopped && !answer.reply?.trim() && !answer.steps?.length;
  }

  // What an answer of claude's adds to the conversation: its reply, what went wrong, or
  // that you stopped Claude (see stop in ClaudeInput.tsx), headed by how long Claude
  // worked on it, from when it started on it to when the answer came (startedAt and at,
  // Date.now() times), with the steps Claude took on the way, when it took any (see
  // claudeSteps.main.ts beside ClaudeInput.tsx). It keeps the answer's ID (answerId), so
  // it goes in only once, and so the main process knows once it's saved. It keeps where
  // the conversation can be forked at it (forkPoint; see fork in ClaudeInput.tsx), when it
  // has one.
  private static message(answer: Answer): ChatMessage {
    const workedMs = answer.at - answer.startedAt;
    const steps = answer.steps?.length ? { steps: answer.steps } : {};
    if (answer.error) {
      const signIn = answer.signIn ? { signIn: answer.signIn } : {};
      return { role: 'error', text: answer.error, ...signIn, workedMs, answerId: answer.id, forkPoint: answer.forkPoint, ...steps };
    }
    if (answer.stopped) return { role: 'stopped', workedMs, answerId: answer.id, forkPoint: answer.forkPoint, ...steps };
    return { role: 'claude', text: answer.reply ?? '', workedMs, at: answer.at, answerId: answer.id, forkPoint: answer.forkPoint, ...steps };
  }
}
