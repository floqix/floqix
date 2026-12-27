import type { DictationPhaseChoices } from './DictationPhaseChoices';
import { DictationPhase } from './dictationPhase';

// Dictation's phase (see DictationPhase): The microphone is off, and what you said couldn't be transcribed, so it's kept for you to try again or cancel.
export class StuckPhase extends DictationPhase {
  pick<T>(choices: DictationPhaseChoices<T>) {
    return choices.stuck;
  }
}
