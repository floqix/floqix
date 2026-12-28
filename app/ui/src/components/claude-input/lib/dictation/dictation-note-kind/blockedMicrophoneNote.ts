import { DictationNoteKind } from './dictationNoteKind';

// The system keeps the app from the microphone (see DictationNoteKind).
export class BlockedMicrophoneNote extends DictationNoteKind {
  override wentWrong() {
    return "Floqix isn't allowed to use the microphone. Allow it in your operating system's privacy settings, then click the microphone again.";
  }
}
