// A value for each phase dictation can be in (see DictationPhase.pick), such as what the text
// box says in each.
export interface DictationPhaseChoices<T> {
  off: T;
  starting: T;
  listening: T;
  transcribing: T;
  stuck: T;
}
