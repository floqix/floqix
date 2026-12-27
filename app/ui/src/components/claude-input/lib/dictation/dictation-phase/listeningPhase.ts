import type { DictationPhaseChoices } from './DictationPhaseChoices';
import { DictationPhase } from './dictationPhase';

// Dictation's phase (see DictationPhase): The microphone listens to you.
export class ListeningPhase extends DictationPhase {
  pick<T>(choices: DictationPhaseChoices<T>) {
    return choices.listening;
  }
}
