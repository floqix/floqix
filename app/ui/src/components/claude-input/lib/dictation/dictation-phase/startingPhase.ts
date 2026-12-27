import type { DictationPhaseChoices } from './DictationPhaseChoices';
import { DictationPhase } from './dictationPhase';

// Dictation's phase (see DictationPhase): The microphone is going on.
export class StartingPhase extends DictationPhase {
  pick<T>(choices: DictationPhaseChoices<T>) {
    return choices.starting;
  }
}
