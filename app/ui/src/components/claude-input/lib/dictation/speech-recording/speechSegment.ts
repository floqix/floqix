import { BridgeRequest } from '@/components/claude-input/lib/bridgeRequest';

// A segment of what you say, half a minute of it at most, which the speech model
// transcribes (see SpeechBridge).
export class SpeechSegment {
  private readonly samples: Float32Array;
  // Its transcription, once it's asked for.
  private asked?: ReturnType<SpeechSegment['transcribe']>;
  private wordless = false;

  constructor(samples: Float32Array) {
    this.samples = samples;
  }

  // What's said in it, or undefined when that couldn't be transcribed, which asking again
  // tries again.
  text() {
    this.asked ??= this.transcribe();
    return this.asked;
  }

  // Whether its text was asked for and no words came: nothing is said in it, or it
  // couldn't be transcribed.
  isWordless() {
    return this.wordless;
  }

  private async transcribe() {
    const answer = await BridgeRequest.answer(() => window.speech.transcribe(this.samples), (error) => ({ error }));
    if (answer.error !== undefined) {
      console.error("Couldn't transcribe speech:", answer.error);
      this.asked = undefined;
    }
    this.wordless = !answer.text;
    return answer.text;
  }
}
