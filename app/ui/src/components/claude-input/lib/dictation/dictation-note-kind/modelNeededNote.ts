import { DictationNoteKind } from './dictationNoteKind';

// Dictation needs the speech model first (see DictationNoteKind).
export class ModelNeededNote extends DictationNoteKind {
  override needsModel() {
    return true;
  }
}
