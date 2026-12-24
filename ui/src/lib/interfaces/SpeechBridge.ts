import type { Transcription, Unsubscribe } from '../bridge.ts';
import type { SpeechModelStatus } from './SpeechModelStatus.ts';

// Turning what you say into the text box into text, on the local machine (see
// TextBox.main.ts): the speech model that does it, which the app downloads once, and the
// text itself.
export interface SpeechBridge {
  modelStatus(): Promise<SpeechModelStatus>;
  // Starts downloading the model, unless it's there or on its way.
  downloadModel(): Promise<void>;
  // Stops the download, if there's one under way.
  cancelDownload(): Promise<void>;
  // Calls listener(status) each time the model's status changes.
  onModelStatus(listener: (status: SpeechModelStatus) => void): Unsubscribe;
  // Has the model loaded by the time there's speech to transcribe.
  prepare(): Promise<void>;
  // What's said in samples, at 16,000 a second, from -1 to 1, and 30 seconds at most.
  transcribe(samples: Float32Array): Promise<Transcription>;
}
