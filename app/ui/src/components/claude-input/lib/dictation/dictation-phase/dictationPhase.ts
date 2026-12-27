import type { DictationPhaseChoices } from './DictationPhaseChoices';

// What the microphone is doing (see Dictation): nothing (off), going on (starting), or
// listening to you; or, once it's off again, what you said is being transcribed
// (transcribing), or that didn't work, and it's kept for you to try again or cancel (stuck).
// A class for each, which DictationPhases has one of each of.
export abstract class DictationPhase {
  // The value of choices for this phase.
  abstract pick<T>(choices: DictationPhaseChoices<T>): T;

  isTranscribing() {
    return this.pick({ off: false, starting: false, listening: false, transcribing: true, stuck: false });
  }

  // Whether the microphone has gone off with what you said kept: it's being transcribed, or
  // that didn't work.
  hasStoppedListening() {
    return this.pick({ off: false, starting: false, listening: false, transcribing: true, stuck: true });
  }
}
