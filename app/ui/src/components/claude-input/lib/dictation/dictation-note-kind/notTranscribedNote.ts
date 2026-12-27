import { DictationNoteKind } from './dictationNoteKind';

// What you said couldn't be transcribed (see DictationNoteKind).
export class NotTranscribedNote extends DictationNoteKind {
  override wentWrong() {
    return "Couldn't transcribe what you said. Press ✓ to try again.";
  }
}
