import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { Step } from '@/lib/bridge';
import type { ConversationState } from './interfaces/ConversationState';
import { SampleConversation } from './sampleConversation';
import { SampleTurn } from './sampleTurn';

// A demo's conversation, which starts as SampleConversation has it, with a message ready
// in the text box. Sending it has Claude work on it for nine seconds, a step at a time,
// and answer (see SampleTurn), without a claude.
export class DemoConversation {
  private now: ConversationState = {
    messages: SampleConversation.messages(),
    workingSince: null,
    steps: [],
    draft: SampleTurn.PROMPT,
  };
  private readonly listeners = new Set<() => void>();
  private readonly timers: number[] = [];

  // The conversation of the demo that calls it, made once for it, which is drawn again as
  // the conversation changes.
  static useDemoConversation() {
    const conversation = useRef<DemoConversation | null>(null);
    conversation.current ??= new DemoConversation();
    useSyncExternalStore(conversation.current.subscribe, conversation.current.state);
    useEffect(() => () => conversation.current?.end(), []);
    return conversation.current;
  }

  readonly state = () => this.now;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  // Sends the message in the text box, and has Claude work on it.
  readonly send = () => {
    const { draft, messages } = this.now;
    if (!draft) return;
    const at = Date.now();
    this.change({ messages: [...messages, { role: 'user', text: draft, at }], workingSince: at, draft: '' });
    for (const { after, step } of SampleTurn.PROGRESS) this.later(after, () => this.take(step));
    this.later(SampleTurn.ANSWERED_AFTER, () => this.answer(at));
  };

  // Claude starts on a step, or is done with one it had started on.
  private take(step: Step) {
    const { steps } = this.now;
    const known = steps.some((each) => each.id === step.id);
    this.change({ steps: known ? steps.map((each) => (each.id === step.id ? step : each)) : [...steps, step] });
  }

  // Claude answers the message sent at a moment (sentAt, a Date.now() time).
  private answer(sentAt: number) {
    const { messages, steps } = this.now;
    const at = Date.now();
    this.change({
      messages: [...messages, { role: 'claude', text: SampleTurn.REPLY, at, workedMs: at - sentAt, answerId: 'sample-sent', steps }],
      workingSince: null,
      steps: [],
    });
  }

  private change(changes: Partial<ConversationState>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }

  private later(after: number, act: () => void) {
    this.timers.push(window.setTimeout(act, after));
  }

  // The demo has gone, so Claude stops working on what it sent.
  private end() {
    for (const timer of this.timers) clearTimeout(timer);
  }
}
