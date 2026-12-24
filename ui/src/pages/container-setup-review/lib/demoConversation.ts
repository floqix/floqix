import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ChatState } from './interfaces/ChatState';

// A demo's chat with a stand-in for Claude, which answers each message two seconds after
// it's sent, with the same short reply, and not until Claude is signed in (signedIn): a
// message sent before that stays unanswered, or waits to be sent (hold), and either goes
// by itself once Claude is.
export class DemoConversation {
  // The message the demos have ready to send.
  static readonly PROMPT = 'Add a dark mode to the settings page';

  private static readonly REPLY =
    'The settings page has a dark mode now. A switch under **Appearance** turns it on, and until you pick one, it follows the system.';
  private static readonly ANSWER_MS = 2000;

  private now: ChatState = { turns: [], sentSignedOut: false, held: [] };
  private answering = false;
  private readonly listeners = new Set<() => void>();
  private timers: number[] = [];

  // The conversation of the demo that calls it, made once for it, which is drawn again as
  // the conversation changes.
  static useDemoConversation() {
    const [conversation] = useState(() => new DemoConversation());
    useSyncExternalStore(conversation.subscribe, conversation.state);
    useEffect(() => conversation.halt, [conversation]);
    return conversation;
  }

  readonly state = () => this.now;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Whether Claude is working on a message.
  working() {
    return this.answering && this.now.turns.some((turn) => turn.reply === null);
  }

  // Starts over with Claude signed out: empty, or, with prompt, with that message sent and
  // unanswered, as in a chat that has just found Claude signed out.
  readonly startOver = (prompt?: string) => {
    this.halt();
    this.answering = false;
    this.change({ turns: prompt ? [DemoConversation.turn(prompt)] : [], sentSignedOut: prompt !== undefined, held: [] });
  };

  // Sends a message, which Claude answers now or once it's signed in.
  readonly send = (prompt: string) => {
    const turn = DemoConversation.turn(prompt);
    this.change({ turns: [...this.now.turns, turn], sentSignedOut: this.now.sentSignedOut || !this.answering });
    if (this.answering) this.answerLater(turn.id);
  };

  // Keeps a message to send by itself once Claude is signed in, or sends it when it is.
  readonly hold = (prompt: string) => {
    if (this.answering) this.send(prompt);
    else this.change({ held: [...this.now.held, prompt] });
  };

  // Claude is signed in: what was held goes, and what went unanswered goes again.
  readonly signedIn = () => {
    if (this.answering) return;
    this.answering = true;
    const going = this.now.held.map((prompt) => DemoConversation.turn(prompt));
    this.change({ turns: [...this.now.turns, ...going], held: [] });
    for (const turn of this.now.turns) if (turn.reply === null) this.answerLater(turn.id);
  };

  private readonly halt = () => {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers = [];
  };

  private static turn(prompt: string) {
    return { id: crypto.randomUUID(), prompt, at: Date.now(), reply: null };
  }

  private answerLater(id: string) {
    const answer = () => {
      this.change({ turns: this.now.turns.map((turn) => (turn.id === id ? { ...turn, reply: DemoConversation.REPLY } : turn)) });
    };
    this.timers.push(window.setTimeout(answer, DemoConversation.ANSWER_MS));
  }

  private change(changes: Partial<ChatState>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
