import { Loudness } from './loudness';
import { Microphone } from './microphone/microphone';
import { SpeechSegmenter } from './speech-segmenter/speechSegmenter';
import { SpeechSegment } from './speechSegment';

// What you say from when the microphone goes on until it goes off. It's split into
// segments (see SpeechSegmenter), and each is transcribed as soon as it's complete, while
// you go on speaking, so once you stop, only the last is left to wait for.
//
// It calls onHeard as each chunk of audio comes, and onOver when it's time to stop: the
// microphone went away, or no words have come for a while, as when you forgot it was on.
export class SpeechRecording {
  // How long a chunk of audio is, in seconds.
  private static readonly CHUNK_SECONDS = 0.06;

  // How many segments in a row without a word mean that none have come for a while: two
  // take from 28 seconds to a minute.
  private static readonly SILENT_SEGMENTS = 2;

  // How long it goes on listening once you're done, in milliseconds: sound takes a moment to
  // get here from the microphone, more from a wireless one, and your last word can come out
  // as another when its end is cut off.
  private static readonly LAST_WORD_MS = 300;

  private readonly onHeard: () => void;
  private readonly onOver: () => void;
  private readonly segmenter = new SpeechSegmenter();
  private readonly segments: SpeechSegment[] = [];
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

  // Everything you said, once it's stopped, or undefined when some of it couldn't be
  // transcribed, which asking again tries again.
  async words() {
    const rest = this.segmenter.rest();
    if (rest.length > 0) this.segments.push(new SpeechSegment(rest));
    const texts = await Promise.all(this.segments.map((segment) => segment.text()));
    if (texts.includes(undefined)) return undefined;
    return texts.filter((text) => text !== '').join(' ');
  }

  // How loud each chunk of it was, from 0 to 1, the latest last.
  levels() {
    return this.heardLevels;
  }

  seconds() {
    return Math.floor(this.heardLevels.length * SpeechRecording.CHUNK_SECONDS);
  }

  private readonly hear = (samples: Float32Array) => {
    if (this.stopped) return;
    const loudness = Loudness.of(samples);
    this.heardLevels.push(loudness);
    const segment = this.segmenter.add(samples, loudness);
    if (segment) void this.transcribe(new SpeechSegment(segment));
    this.onHeard();
  };

  // Has a segment transcribed while you go on speaking.
  private async transcribe(segment: SpeechSegment) {
    this.segments.push(segment);
    await segment.text();
    if (!this.stopped && this.hasGoneQuiet()) this.onOver();
  }

  private hasGoneQuiet() {
    const latest = this.segments.slice(-SpeechRecording.SILENT_SEGMENTS);
    return latest.length === SpeechRecording.SILENT_SEGMENTS && latest.every((segment) => segment.isWordless());
  }
}
