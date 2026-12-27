import { DictationNoteKind } from './dictationNoteKind';

// Nothing was said (see DictationNoteKind).
export class NoSpeechNote extends DictationNoteKind {
  override wentWrong() {
    return 'No speech detected. Check that your microphone is on, then try again.';
  }
}
