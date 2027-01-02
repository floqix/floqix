// Runs in the main process (see the top of main.ts): says what transcribes what you dictate: the
// speech model on the local machine, or in an app started with --mock-speech=<words>, a mock
// that hears those words in any sound.
import { AppFlags } from '../../../../../../lib/app-flags/appFlags.main.ts';
import { MockSpeechRecognizer } from './mockSpeechRecognizer.main.ts';
import { RealSpeechRecognizer } from './real-speech-recognizer/realSpeechRecognizer.main.ts';
import type { SpeechRecognizer } from './speechRecognizer.main.ts';

export class SpeechRecognizerProvider {
  // What transcribes what you dictate.
  static get(): SpeechRecognizer {
    return AppFlags.MOCK_SPEECH.isGiven() ? new MockSpeechRecognizer(AppFlags.MOCK_SPEECH.value()) : new RealSpeechRecognizer();
  }
}
