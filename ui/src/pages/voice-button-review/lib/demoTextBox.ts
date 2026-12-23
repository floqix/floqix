import { useState, useSyncExternalStore, type RefObject } from 'react';
import type { HeardWords } from './interfaces/HeardWords';
import { Dictation } from './dictation';
import { MicrophoneSetup } from './microphoneSetup';

// What a demo starts from: an empty box, one with something typed in it already, Claude at
// work, a computer nobody has dictated on yet, or one without a microphone.
export type Situation = 'empty' | 'draft' | 'working' | 'first-use' | 'no-microphone';

// A demo's text box: what's in it, and what you say going into it. Your words go in at the
// cursor, or in place of the text you've selected, spaced from the words around them.
// Typing ends a dictation and keeps the words it heard; cancelling one leaves the box as it
// was before it. What you send shows over the box, and goes nowhere.
//
// With live, the words show in the box as you speak, and otherwise all at once when you
// stop. One is made for each demo, by useDemoTextBox.
export class DemoTextBox {
  // What the box holds at first where something has been typed in it already.
  private static readonly DRAFT = 'The login page signs people out too early.';

  // Whether the words show in the box as you speak.
  readonly live: boolean;
  // The box's own element, for where its cursor is.
  readonly textareaRef: RefObject<HTMLTextAreaElement | null> = { current: null };
  // What the microphone is doing, and what it still needs before it can listen.
  readonly dictation = new Dictation(() => this.changed());
  readonly setup = new MicrophoneSetup(() => this.changed());

  private startedFrom: Situation = 'empty';
  private claudeWorks = false;
  // What's in the box, without the words of a dictation still going on, and the part of it
  // they take the place of, which is empty at a cursor.
  private typed = '';
  private place = { from: 0, to: 0 };
  // Where the last dictation left the cursor, until you type.
  private leftCursorAt: number | undefined;
  // Whether what's in the box goes as soon as the last words have settled (see send).
  private sendsOnceSettled = false;
  private lastSent: { text: string; at: number } | undefined;
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  constructor(live: boolean) {
    this.live = live;
  }

  // A DemoTextBox for the demo that calls it, made once, which the demo draws again each
  // time it changes.
  static useDemoTextBox({ live }: { live: boolean }) {
    const [box] = useState(() => new DemoTextBox(live));
    useSyncExternalStore(box.subscribe, box.getVersion);
    return box;
  }

  situation() {
    return this.startedFrom;
  }

  // Starts the demo over from situation.
  startFrom(situation: Situation) {
    this.stopDictating();
    this.setup.startOver({ microphone: situation !== 'no-microphone', model: situation !== 'first-use' });
    this.startedFrom = situation;
    this.claudeWorks = situation === 'working';
    this.typed = situation === 'draft' ? DemoTextBox.DRAFT : '';
    this.leftCursorAt = this.typed.length;
    this.lastSent = undefined;
    this.changed();
  }

  // Whether Claude is at work, which makes what you send wait its turn.
  working() {
    return this.claudeWorks;
  }

  sent() {
    return this.lastSent;
  }

  // What the box shows, with the words heard so far in their place.
  text() {
    const { before, settled, unsettled, after } = this.parts();
    return before + settled + unsettled + after;
  }

  // The part of text() that may still change as more is heard, from one character to
  // another, or undefined while there's none.
  unsettled() {
    const { before, settled, unsettled } = this.parts();
    const from = before.length + settled.length;
    return unsettled ? { from, to: from + unsettled.length } : undefined;
  }

  // Where the cursor belongs in text(), after the words heard, or undefined where it's
  // yours to move.
  cursor() {
    const { before, settled, unsettled } = this.parts();
    if (settled || unsettled) return before.length + settled.length + unsettled.length;
    return this.dictation.phase() === 'off' ? this.leftCursorAt : undefined;
  }

  // What you type, which ends a dictation and keeps the words it heard.
  write(text: string) {
    this.stopDictating();
    this.typed = text;
    this.leftCursorAt = undefined;
    this.changed();
  }

  // Turns the microphone on, or, when it can't listen yet, says what it needs.
  listen() {
    if (!this.setup.canListen()) return;
    const { selectionStart, selectionEnd } = this.textareaRef.current ?? { selectionStart: this.typed.length, selectionEnd: this.typed.length };
    this.place = { from: selectionStart, to: selectionEnd };
    this.leftCursorAt = undefined;
    this.dictation.start();
  }

  // Turns the microphone off, and once the last words have settled, leaves them all in the
  // box.
  finish() {
    this.dictation.finish((words) => {
      const { before, settled, after } = this.around({ settled: words, unsettled: '' });
      this.typed = before + settled + after;
      this.leftCursorAt = before.length + settled.length;
      this.changed();
      if (this.sendsOnceSettled) this.sendNow();
    });
  }

  // Turns the microphone off, and leaves the box as it was before it went on.
  cancel() {
    this.stopDictating();
    this.leftCursorAt = this.place.from;
    this.changed();
  }

  // Sends what's in the box, or, while you're speaking, turns the microphone off and sends
  // it once the last words have settled.
  send() {
    if (this.dictation.phase() === 'off') {
      this.sendNow();
      return;
    }
    this.sendsOnceSettled = true;
    this.finish();
  }

  // Stops Claude, as Stop does.
  readonly stopClaude = () => {
    this.claudeWorks = false;
    this.changed();
  };

  // Puts the cursor back in the box, as a press on a button takes it away.
  focus() {
    this.textareaRef.current?.focus();
  }

  private stopDictating() {
    this.sendsOnceSettled = false;
    this.dictation.drop();
  }

  private sendNow() {
    this.sendsOnceSettled = false;
    const text = this.typed.trim();
    if (!text) return;
    this.lastSent = { text, at: Date.now() };
    this.typed = '';
    this.leftCursorAt = 0;
    this.changed();
  }

  // The box's text around the words heard so far, which don't show until you stop unless
  // it's live.
  private parts() {
    if (!this.live || this.dictation.phase() === 'off') return { before: this.typed, settled: '', unsettled: '', after: '' };
    return this.around(this.dictation.heard());
  }

  // The box's text before and after its place for words, with the words between, and a space
  // wherever two would run together.
  private around({ settled, unsettled }: HeardWords) {
    if (!settled && !unsettled) return { before: this.typed, settled, unsettled, after: '' };
    const before = this.typed.slice(0, this.place.from);
    const after = this.typed.slice(this.place.to);
    return {
      before: /\S$/.test(before) ? `${before} ` : before,
      settled: settled && unsettled ? `${settled} ` : settled,
      unsettled,
      after: /^\w/.test(after) ? ` ${after}` : after,
    };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
