import type { DictationPhaseChoices } from './DictationPhaseChoices';
import { DictationPhase } from './dictationPhase';

// Dictation's phase (see DictationPhase): The microphone is off, with nothing kept.
export class OffPhase extends DictationPhase {
  pick<T>(choices: DictationPhaseChoices<T>) {
    return choices.off;
  }
}
