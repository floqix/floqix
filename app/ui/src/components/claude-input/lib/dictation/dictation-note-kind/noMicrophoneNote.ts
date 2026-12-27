import { DictationNoteKind } from './dictationNoteKind';

// There's no microphone (see DictationNoteKind).
export class NoMicrophoneNote extends DictationNoteKind {
  override wentWrong() {
    return 'No microphone found. Plug one in, then click the microphone again.';
  }
}
