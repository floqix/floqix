import { DictationNoteKind } from './dictationNoteKind';

// What you said can't be transcribed before the speech model, which is corrupted, is
// downloaded again (see DictationNoteKind).
export class ModelCorruptedNote extends DictationNoteKind {
  override needsModel() {
    return true;
  }

  override isModelCorrupted() {
    return true;
  }
}
