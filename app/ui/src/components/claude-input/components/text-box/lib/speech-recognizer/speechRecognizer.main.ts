// Runs in the main process (see TextBox.main.ts, which answers the page with one): what
// transcribes what you dictate, with a speech model on the local machine, which has to be
// downloaded once (RealSpeechRecognizer), or a mock of it that hears the same words in any
// sound (MockSpeechRecognizer). SpeechRecognizerProvider says which of them the app has.
import type { SpeechModelStatus, Transcription } from '../../../../../../lib/bridge.ts';

export abstract class SpeechRecognizer {
  // How the speech model is: still to be downloaded, on its way, or ready.
  abstract modelStatus(): SpeechModelStatus;

  // Starts downloading the model, unless it's there or on its way already.
  abstract downloadModel(): void;

  // Stops the download under way.
  abstract cancelDownload(): void;

  // Gets ready to transcribe, as the microphone goes on.
  abstract prepare(): void;

  // What's said in samples, at 16,000 a second and 30 seconds at most, or '' when nothing is.
  abstract transcribe(samples: Float32Array): Promise<Transcription>;
}
