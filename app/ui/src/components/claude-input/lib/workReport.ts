import { useLayoutEffect, useRef } from 'react';
import type { ChatMessage } from '../../../lib/bridge.ts';

// A chat's session as its latest render has it (see useWorkReport): whether anything is
// under way in it, a run or work in the background (busy), whether Claude works on a run of
// the chat's (working), whether another message goes now, the next one queued or the one
// that asks Claude to pick up a task (nextGoes), whether Claude's latest answer was an error
// (failed), and the conversation (messages).
type SessionNow = { busy: boolean; working: boolean; nextGoes: boolean; failed: boolean; messages: ChatMessage[] };

// What a chat tells the sidebar of its session at work (see onWorkingChange and onDone in
// ClaudeInput.tsx): that it's at work when it is without a run of the chat's, that it has
// stopped, with when Claude's answer came, and that Claude is done and waits for you.
//
// The session is done once Claude's answer has come and nothing is at work, unless
// another message goes now, which keeps it at work, as when you stop Claude with a
// message waiting. Only then is the sidebar told that it stopped, so the tab isn't marked
// as having an answer you haven't seen while Claude goes on to that message, or while its
// commands and subagents work on in the background and Claude answers what came of them.
//
// As the user asked, an error is told as it comes instead, whatever works on in the
// background: the session has stopped, and waits for you, while what works on may never
// end, as a dev server doesn't. Once something there does end, Claude goes on by itself,
// and the session is at work again.
//
// A session at work without a run, such as one whose subagents work on as the chat starts
// over, is told as working from the last message you sent. It's told before the window
// paints, so the tab never shows a finished tab's indicator for a frame on the way, and
// this checks after every render rather than only when the session stops, as an answer a
// chat takes up as it starts over comes while it wasn't at work (see takeUp in
// ClaudeInput.tsx).
//
// One WorkReport tells of one chat, made by useWorkReport for the chat that calls it. Its
// tests run it in Node.
export class WorkReport {
  // Whether the session was at work as of the chat's last render, to tell when it starts
  // and stops, and when the answer that ended its last run came (see answered), until the
  // sidebar has been told.
  private wasAtWork = false;
  private answeredAt?: number;

  // Tells the sidebar of the chat's session (session) through onWorkingChange and onDone,
  // after each render of the chat and before the window paints (see above).
  static useWorkReport(
    session: SessionNow,
    onWorkingChange?: ((working: boolean, at: number) => void),
    onDone?: ((failed: boolean) => void),
  ): WorkReport {
    const report = useRef<WorkReport>(null);
    report.current ??= new WorkReport();
    const now = report.current;
    useLayoutEffect(() => {
      now.tell(session, onWorkingChange, onDone);
    });
    return now;
  }

  // The answer that ends the chat's run came at at (a Date.now() time), which the sidebar
  // learns once Claude is done (see above).
  answered(at: number) {
    this.answeredAt = at;
  }

  // Tells the sidebar what has changed of the session since the chat's last render.
  tell(
    { busy, working, nextGoes, failed, messages }: SessionNow,
    onWorkingChange?: ((working: boolean, at: number) => void),
    onDone?: ((failed: boolean) => void),
  ) {
    const was = this.wasAtWork;
    const atWork = busy && (working || !failed);
    this.wasAtWork = atWork;
    if (atWork && !was && !working) {
      onWorkingChange?.(true, messages.findLast((message) => message.role === 'user')?.at ?? Date.now());
    }
    if (atWork || nextGoes) return;
    if (this.answeredAt !== undefined) onWorkingChange?.(false, this.answeredAt);
    else if (was) onWorkingChange?.(false, Date.now());
    this.answeredAt = undefined;
    if (was) onDone?.(failed);
  }
}
