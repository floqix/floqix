import { BridgeRequest } from '@/components/claude-input/lib/bridgeRequest';

// A stretch of what you say, half a minute of it at most, which the speech model turns into
// text (see SpeechBridge).
export class SpeechStretch {
  private readonly samples: Float32Array;
  // Its text, once it's asked for, and once it has come.
  private asked: Promise<string | undefined> | undefined;
  private written: string | undefined;

  constructor(samples: Float32Array) {
    this.samples = samples;
  }

  // What's said in it, or undefined when that couldn't be turned into text, which asking
  // again tries again.
  text() {
    this.asked ??= this.write();
    return this.asked;
  }

  // Whether it has been turned into text and nothing is said in it.
  isWordless() {
    return this.written === '';
  }

  private async write() {
    const answer = await BridgeRequest.answer(() => window.speech.transcribe(this.samples), (error) => ({ error }));
    if (answer.error !== undefined) {
      console.error("Couldn't turn speech into text:", answer.error);
      this.asked = undefined;
    }
    this.written = answer.text;
    return this.written;
  }
}
