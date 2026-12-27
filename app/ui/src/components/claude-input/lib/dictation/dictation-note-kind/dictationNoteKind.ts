// What there is to say about dictation over the text (see DictationNote): it needs the speech
// model first, or the model is corrupted and has to be downloaded again; or, in red, what went
// wrong. A class for each, which DictationNoteKinds has one of each of.
export abstract class DictationNoteKind {
  // Whether it says that dictation needs the speech model first (see SpeechModelNote).
  needsModel() {
    return false;
  }

  // Whether the model it needs was corrupted, and has to be downloaded again.
  isModelCorrupted() {
    return false;
  }

  // What went wrong, and what to do about it, or nothing when it says that dictation needs
  // the model.
  wentWrong() {
    return '';
  }
}
