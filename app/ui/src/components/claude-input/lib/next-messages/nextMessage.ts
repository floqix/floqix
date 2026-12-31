// Its imports come by their path rather than through @/, and with their extension, so the
// tests beside this file, which Node runs, can load it.
import type { ChatMessage, ModelPick, SentFile } from '../../../../lib/bridge.ts';
import type { UpcomingRun } from '../../../../lib/interfaces/UpcomingRun.ts';
import type { WrittenMessage } from '../../../../lib/interfaces/WrittenMessage.ts';
import { SavedModelPick } from '../../../../lib/savedModelPick.ts';
import { Conversation } from '../conversation.ts';
import type { SessionToResume } from '../sessionToResume.ts';

// The message that goes to Claude next in a chat, once it's in line to, until Claude begins on
// it (see NextMessages, which picks it): one you've just sent, or the next of the queue
// (NextQueuedMessage), the one that asks Claude to pick up the session's task
// (NextTaskMessage), or what you sent before, which goes again (NextResentMessage).
export abstract class NextMessage {
  // The ID of the run it starts, and since when it waits to go (a Date.now() time).
  readonly id: string;
  readonly sentAt: number;
  // What it says, with the files attached to it, and the permission mode, and the model and
  // effort level, that it goes with.
  readonly text: string;
  readonly files: SentFile[];
  readonly permissionMode: string;
  readonly pick: ModelPick;
  // Whether it asks Claude to pick up the session's task, and whether the conversation has it
  // already, as what goes again.
  readonly picksUpTask: boolean = false;
  readonly goesAgain: boolean = false;

  constructor({ id, sentAt, permissionMode, pick }: UpcomingRun, { text, files }: WrittenMessage) {
    this.id = id;
    this.sentAt = sentAt;
    this.permissionMode = permissionMode;
    this.pick = SavedModelPick.of(pick);
    this.text = text;
    this.files = files;
  }

  // The conversation (messages) as the chat, opened at openedAt (a Date.now() time), shows it
  // while the message waits: with it at its end, as if it had gone.
  shownIn(messages: ChatMessage[], openedAt: number): ChatMessage[] {
    return Conversation.withWaiting(messages, { text: this.text, files: this.files, at: this.sentAt }, openedAt);
  }

  // The conversation (messages) once Claude has begun on it. It keeps its run's ID, so a chat
  // that takes the run up can tell what it asked.
  begunIn(messages: ChatMessage[]): ChatMessage[] {
    return [...messages, { role: 'user', text: this.text, at: this.sentAt, files: this.files, runId: this.id }];
  }

  // What it asks claude to go on in (see AskRequest), session being the chat's as it is now.
  sessionToAsk(session: SessionToResume) {
    return session.forAsk();
  }

  // Has the chat's session (session) be the one it asked for, as Claude begins on it: the same,
  // unless a kind of message goes on in another.
  beginIn(_session: SessionToResume) {}
}
