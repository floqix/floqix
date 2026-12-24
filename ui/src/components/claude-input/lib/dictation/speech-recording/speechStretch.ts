import { BridgeRequest } from '@/components/claude-input/lib/bridgeRequest';

// A stretch of what you say, half a minute of it at most, which the speech model turns into
// text (see SpeechBridge).
export class SpeechStretch {
  private readonly samples: Float32Array;
  // Its text, once it's asked for.
  private asked: Promise<string | undefined> | undefined;
  private wordless = false;

  constructor(samples: Float32Array) {
    this.samples = samples;
  }

  // What's said in it, or undefined when that couldn't be turned into text, which asking
  // again tries again.
  text() {
    this.asked ??= this.write();
    return this.asked;
  }

  // Whether its text was asked for and no words came: nothing is said in it, or it couldn't
  // be turned into text.
  isWordless() {
    return this.wordless;
  }

  private async write() {
    const answer = await BridgeRequest.answer(() => window.speech.transcribe(this.samples), (error) => ({ error }));
    if (answer.error !== undefined) {
      console.error("Couldn't turn speech into text:", answer.error);
      this.asked = undefined;
    }
    this.wordless = !answer.text;
    return answer.text;
  }
}
