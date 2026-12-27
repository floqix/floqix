import { BlockedMicrophoneNote } from './blockedMicrophoneNote';
import type { DictationNoteKind } from './dictationNoteKind';
import { MicrophoneFailedNote } from './microphoneFailedNote';
import { ModelCorruptedNote } from './modelCorruptedNote';
import { ModelNeededNote } from './modelNeededNote';
import { NoMicrophoneNote } from './noMicrophoneNote';
import { NoSpeechNote } from './noSpeechNote';
import { NotTranscribedNote } from './notTranscribedNote';

// What there can be to say about dictation (see DictationNoteKind), one of each.
export class DictationNoteKinds {
  static readonly MODEL_NEEDED: DictationNoteKind = new ModelNeededNote();
  static readonly MODEL_CORRUPTED: DictationNoteKind = new ModelCorruptedNote();
  static readonly NO_MICROPHONE: DictationNoteKind = new NoMicrophoneNote();
  static readonly BLOCKED_MICROPHONE: DictationNoteKind = new BlockedMicrophoneNote();
  static readonly MICROPHONE_FAILED: DictationNoteKind = new MicrophoneFailedNote();
  static readonly NO_SPEECH: DictationNoteKind = new NoSpeechNote();
  static readonly NOT_TRANSCRIBED: DictationNoteKind = new NotTranscribedNote();
}
