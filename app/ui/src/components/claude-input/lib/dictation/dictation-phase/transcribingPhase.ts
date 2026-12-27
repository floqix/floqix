import type { DictationPhaseChoices } from './DictationPhaseChoices';
import { DictationPhase } from './dictationPhase';

// Dictation's phase (see DictationPhase): The microphone is off, and what you said is being transcribed.
export class TranscribingPhase extends DictationPhase {
  pick<T>(choices: DictationPhaseChoices<T>) {
    return choices.transcribing;
  }
}
