// Its imports come by their path rather than through @/, and with their extension, so the
// tests beside this file, which Node runs, can load it.
import { useRef } from 'react';
import type { Answer, Chat, ForkPoint } from '../../../lib/bridge.ts';

// Which of claude's sessions a chat's next message goes on in: the one claude named for
// the conversation, so each message continues it; or, in a chat forked from another's, or
// rolled back, that has none of its own yet, where its next message starts one from
// (forkFrom; see ForkPoint), until claude names it; or neither, for a new conversation.
//
// One SessionToResume is made for each chat, by useSessionToResume, from the conversation
// it opens with.
export class SessionToResume {
  // claude's ID for the conversation, while it has one.
  private sessionId?: string;
  // Where the next message starts the conversation's session from, while it has none, if
  // anywhere.
  private forkFrom?: ForkPoint;

  constructor(opening?: Chat) {
    this.sessionId = opening?.sessionId;
    this.forkFrom = opening?.forkFrom;
  }

  // The SessionToResume of the chat that calls it, made once, from the conversation it
  // opens with (opening).
  static useSessionToResume(opening?: Chat): SessionToResume {
    const session = useRef<SessionToResume | null>(null);
    session.current ??= new SessionToResume(opening);
    return session.current;
  }

  // What a message asks claude to go on in (see AskRequest): the session, or, while
  // there's none, where to start one from, each left out when there's none.
  forAsk() {
    if (this.sessionId) return { sessionId: this.sessionId };
    return this.forkFrom ? { forkFrom: this.forkFrom } : {};
  }

  // The session as the conversation is saved with it (see Chat).
  saved() {
    return { ...(this.sessionId ? { sessionId: this.sessionId } : {}), ...(this.forkFrom ? { forkFrom: this.forkFrom } : {}) };
  }

  // claude's ID for the session the conversation is in, whose checkpoints a rollback
  // restores the files from: its own, or while it has none, the one it starts from; or
  // undefined.
  latest() {
    return this.sessionId ?? this.forkFrom?.sessionId;
  }

  // Takes the session an answer names (see take in ClaudeInput.tsx), which the next
  // message continues. In a chat that has none of its own yet (forkFrom), an error leaves
  // it so: claude names a session then even when it made none, as when the session to
  // fork isn't there any more, so the next message forks it again.
  took(answer: Answer) {
    if (!answer.sessionId || (this.forkFrom && answer.error)) return;
    this.sessionId = answer.sessionId;
    this.forkFrom = undefined;
  }

  // The conversation has been rolled back (see rollBack in ClaudeInput.tsx): its next
  // message goes on from claude's session as it was at resumeAt, the end of the answer
  // before the turn rolled back, in a session of its own, or starts a new conversation
  // when there's none (null).
  rolledBack(resumeAt: ForkPoint | null) {
    this.sessionId = undefined;
    this.forkFrom = resumeAt ?? undefined;
  }
}
