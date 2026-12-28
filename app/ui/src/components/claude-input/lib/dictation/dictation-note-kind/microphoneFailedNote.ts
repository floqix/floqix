import { DictationNoteKind } from './dictationNoteKind';

// The microphone won't start (see DictationNoteKind).
export class MicrophoneFailedNote extends DictationNoteKind {
  override wentWrong() {
    return "Couldn't turn on the microphone. Another app may be using it. Try again in a moment.";
  }
}
