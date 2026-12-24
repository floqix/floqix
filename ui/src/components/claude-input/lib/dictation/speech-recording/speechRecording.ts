import { Loudness } from './loudness';
import { Microphone } from './microphone/microphone';
import { SpeechStretch } from './speechStretch';
import { StretchCutter } from './stretch-cutter/stretchCutter';

// What you say from when the microphone goes on until it goes off. It's cut into stretches
// (see StretchCutter), and each is turned into text as soon as it's cut, while you go on
// speaking, so once you stop, only the last is left to wait for.
//
// It calls onHeard as each piece of sound comes, and onOver when it's time to stop: the
// microphone went away, or no words have come for a while, as when you forgot it was on.
export class SpeechRecording {
  // How long a piece of sound is, in seconds.
  private static readonly PIECE = 0.06;

  // How many stretches in a row without a word mean that none have come for a while: two
  // take from 28 seconds to a minute.
  private static readonly QUIET_STRETCHES = 2;

  // How long it goes on listening once you're done, in milliseconds: sound takes a moment to
  // get here from the microphone, more from a wireless one, and your last word can come out
  // as another when its end is cut off.
  private static readonly LAST_WORD_MS = 300;

  private readonly onHeard: () => void;
  private readonly onOver: () => void;
  private readonly cutter = new StretchCutter();
  private readonly stretches: SpeechStretch[] = [];
  private readonly heardLevels: number[] = [];
  private microphone: Microphone | undefined;
  private stopped = false;

  constructor(onHeard: () => void, onOver: () => void) {
    this.onHeard = onHeard;
    this.onOver = onOver;
  }

  // Turns the microphone on, unless it's stopped by the time it's on. Rejects when it can't
  // be turned on (see Microphone.open).
  async start() {
    this.microphone = await Microphone.open(this.hear, this.onOver);
    if (this.stopped) this.microphone.close();
  }

  // Turns the microphone off, unless it's off already.
  stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.microphone?.close();
  }

  // Turns it off once all you've said has come through, unless it's off already.
  async finish() {
    if (this.stopped) return;
    await new Promise((resolve) => setTimeout(resolve, SpeechRecording.LAST_WORD_MS));
    this.stop();
  }

  // Everything you said, once it's stopped, or undefined when some of it couldn't be turned
  // into text, which asking again tries again.
  async words() {
    const rest = this.cutter.rest();
    if (rest.length > 0) this.stretches.push(new SpeechStretch(rest));
    const texts = await Promise.all(this.stretches.map((stretch) => stretch.text()));
    if (texts.includes(undefined)) return undefined;
    return texts.filter((text) => text !== '').join(' ');
  }

  // How loud each piece of it was, from 0 to 1, the latest last.
  levels() {
    return this.heardLevels;
  }

  seconds() {
    return Math.floor(this.heardLevels.length * SpeechRecording.PIECE);
  }

  private readonly hear = (samples: Float32Array) => {
    if (this.stopped) return;
    const loudness = Loudness.of(samples);
    this.heardLevels.push(loudness);
    const stretch = this.cutter.add(samples, loudness);
    if (stretch) void this.write(new SpeechStretch(stretch));
    this.onHeard();
  };

  // Has a stretch turned into text while you go on speaking.
  private async write(stretch: SpeechStretch) {
    this.stretches.push(stretch);
    await stretch.text();
    if (!this.stopped && this.hasGoneQuiet()) this.onOver();
  }

  private hasGoneQuiet() {
    const latest = this.stretches.slice(-SpeechRecording.QUIET_STRETCHES);
    return latest.length === SpeechRecording.QUIET_STRETCHES && latest.every((stretch) => stretch.isWordless());
  }
}
