import type { HeardWords } from './interfaces/HeardWords';
import { SampleSpeech } from './sampleSpeech';

// What a dictation is doing: nothing (off), listening to you, or, once you've stopped it,
// working out the last words (finishing).
export type DictationPhase = 'off' | 'listening' | 'finishing';

// A dictation as the demos play it, from turning the microphone on to the last words. The
// sample sentence stands in for your voice (see SampleSpeech), so no microphone is used. It
// calls onChange each time what it's doing, what it has heard or the second it's in changes,
// but not for how loud the voice is, which changes with every frame.
export class Dictation {
  // How often it looks for newly heard words, and how long the last ones take to settle once
  // you stop it, in ms.
  private static readonly CHECK_EVERY = 100;
  private static readonly SETTLING = 900;

  private readonly onChange: () => void;
  private current: DictationPhase = 'off';
  // When it started listening, and for how long it had listened when it was stopped, in ms.
  private startedAt = 0;
  private listenedFor = 0;
  // What its last look found (see check), and what looks again, or waits for the last words.
  private lastFound = '';
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  phase() {
    return this.current;
  }

  // For how long it has listened, in ms.
  time() {
    return this.current === 'listening' ? performance.now() - this.startedAt : this.listenedFor;
  }

  heard(): HeardWords {
    return SampleSpeech.heard(this.time());
  }

  // How loud the voice is now, from 0 to 1.
  level() {
    return SampleSpeech.level(this.time());
  }

  start() {
    this.startedAt = performance.now();
    this.current = 'listening';
    this.timer = setInterval(this.check, Dictation.CHECK_EVERY);
    this.onChange();
  }

  // Stops listening, and hands onSettled what was said, as written, once it has all settled.
  finish(onSettled: (words: string) => void) {
    if (this.current !== 'listening') return;
    this.stopListening();
    this.current = 'finishing';
    this.timer = setTimeout(() => {
      this.current = 'off';
      onSettled(SampleSpeech.written(this.listenedFor));
    }, Dictation.SETTLING);
    this.onChange();
  }

  // Stops at once, and leaves what was said.
  drop() {
    this.stopListening();
    this.current = 'off';
  }

  private stopListening() {
    this.listenedFor = this.time();
    clearInterval(this.timer);
  }

  private readonly check = () => {
    const { settled, unsettled } = this.heard();
    const found = `${Math.floor(this.time() / 1000)} ${settled} ${unsettled}`;
    if (found === this.lastFound) return;
    this.lastFound = found;
    this.onChange();
  };
}
