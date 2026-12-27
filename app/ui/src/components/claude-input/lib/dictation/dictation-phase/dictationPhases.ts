import type { DictationPhase } from './dictationPhase';
import { ListeningPhase } from './listeningPhase';
import { OffPhase } from './offPhase';
import { StartingPhase } from './startingPhase';
import { StuckPhase } from './stuckPhase';
import { TranscribingPhase } from './transcribingPhase';

// The phases dictation can be in (see DictationPhase), one of each.
export class DictationPhases {
  static readonly OFF: DictationPhase = new OffPhase();
  static readonly STARTING: DictationPhase = new StartingPhase();
  static readonly LISTENING: DictationPhase = new ListeningPhase();
  static readonly TRANSCRIBING: DictationPhase = new TranscribingPhase();
  static readonly STUCK: DictationPhase = new StuckPhase();
}
