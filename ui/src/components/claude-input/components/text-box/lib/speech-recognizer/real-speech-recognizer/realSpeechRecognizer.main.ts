// Runs in the main process (see TextBox.main.ts): the speech recognizer that transcribes
// with the speech model the app downloads (see SpeechModel), in a process of its own (see
// SpeechProcess).
import { SpeechRecognizer } from '../speechRecognizer.main.ts';
import { SpeechModel } from './speech-model/speechModel.main.ts';
import { SpeechProcess } from './speech-process/speechProcess.main.ts';

export class RealSpeechRecognizer extends SpeechRecognizer {
  modelStatus() {
    return SpeechModel.status();
  }

  downloadModel() {
    SpeechModel.download();
  }

  cancelDownload() {
    SpeechModel.cancelDownload();
  }

  prepare() {
    SpeechProcess.prepare();
  }

  transcribe(samples: Float32Array) {
    return SpeechProcess.transcribe(samples);
  }
}
