// Runs in the main process (see TextBox.main.ts): a mock of the speech recognizer, for a
// copy of the app started with --mock-speech=<words>, as the e2e tests and Claude's checks
// start it. It hears those words in any sound, and nothing in silence, so what comes from
// the microphone still counts, and its model is always there, with nothing to download.
import type { SpeechModelStatus, Transcription } from '../../../../../../lib/bridge.ts';
import { SpeechRecognizer } from './speechRecognizer.main.ts';

export class MockSpeechRecognizer extends SpeechRecognizer {
  // How far from 0 a sample must be, of 1 at most, to count as sound.
  private static readonly SOUND = 0.01;

  // What it hears in any sound.
  private readonly words: string;

  constructor(words: string) {
    super();
    this.words = words;
  }

  modelStatus(): SpeechModelStatus {
    return { state: 'ready', downloadedMb: 0, totalMb: 0 };
  }

  downloadModel() {}

  cancelDownload() {}

  prepare() {}

  async transcribe(samples: Float32Array): Promise<Transcription> {
    return { text: samples.some((sample) => Math.abs(sample) > MockSpeechRecognizer.SOUND) ? this.words : '' };
  }
}
