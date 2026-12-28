import { useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { DictationNoteKind } from './dictation-note-kind/dictationNoteKind';
import { DictationNoteKinds } from './dictation-note-kind/dictationNoteKinds';
import type { DictationPhase } from './dictation-phase/dictationPhase';
import { DictationPhases } from './dictation-phase/dictationPhases';
import { SpeechRecording } from './speech-recording/speechRecording';

// How it is now: what the microphone is doing (see DictationPhase), what there is to say
// about it over the text, if anything (see DictationNoteKind), and the words on their way to
// the box, if any.
type State = { phase: DictationPhase; note?: DictationNoteKind; words: string };

// Dictation into the text box, instead of typing (see TextBox): the microphone goes on
// with start, and off with finish, which hands over everything you said at once, as text,
// or with cancel, which discards it. What you say is transcribed on the local machine
// (see SpeechRecording), by a speech model the app downloads the first time (see
// SpeechModel).
//
// Each chat makes one, by useDictation, for its text box to follow, by useSpokenWords.
export class Dictation {
  private now: State = { phase: DictationPhases.OFF, words: '' };
  // What you're saying, from the click that starts it until it's handed over or
  // discarded.
  private recording?: SpeechRecording;
  // How many seconds of it are showing.
  private shownSeconds = 0;
  private readonly changes = new ChangeNotifier();

  // The one of the chat that calls it, which stays the same from one time it's drawn to the
  // next, and doesn't have the chat drawn again as it changes.
  static useDictation() {
    const [dictation] = useState(() => new Dictation());
    return dictation;
  }

  // For the text box you dictate into, which is drawn again each time dictation changes:
  // calls onWords with what you said, once the box can take it. When the box goes out of
  // sight (visible), or its chat does, the microphone goes off as finish has it, since
  // nothing would show that it's on, and what you said waits until the chat is back.
  static useSpokenWords(dictation: Dictation, visible: boolean, onWords: (words: string) => void) {
    ChangeNotifier.useChanges(dictation.changes);
    const { words } = dictation.now;
    const putInBox = useEffectEvent(onWords);

    // The box takes them just after React has drawn it, and before the window paints: React
    // would put the box's text back as it was if it changed while React is still at it.
    useLayoutEffect(() => {
      if (words === '') return;
      dictation.change({ words: '' });
      queueMicrotask(() => putInBox(words));
    }, [dictation, words]);

    useEffect(() => (visible ? () => void dictation.finish() : undefined), [dictation, visible]);
  }

  phase() {
    return this.now.phase;
  }

  // Whether you're dictating, or what you said isn't in the box yet.
  isOn() {
    return this.now.phase !== DictationPhases.OFF;
  }

  note() {
    return this.now.note;
  }

  // For how long you've been speaking.
  seconds() {
    return this.shownSeconds;
  }

  // How loud your voice was in each 60 ms of it, from 0 to 1, the latest last.
  levels() {
    return this.recording?.levels() ?? [];
  }

  // Turns the microphone on, or says what it needs first (note).
  readonly start = async () => {
    if (this.recording) return;
    const recording = new SpeechRecording(this.tick, this.finish);
    this.recording = recording;
    try {
      const { state } = await window.speech.modelStatus();
      if (this.recording !== recording) return;
      if (state !== 'ready') {
        this.end({ note: DictationNoteKinds.MODEL_NEEDED });
        return;
      }
      this.change({ phase: DictationPhases.STARTING, note: undefined });
      await recording.start();
      if (this.recording !== recording) return;
      this.change({ phase: DictationPhases.LISTENING });
      void window.speech.prepare();
    } catch (error) {
      if (this.recording === recording) this.end({ note: Dictation.whyNot(error) });
    }
  };

  // Turns the microphone off and has the box take what you said, once all of it is
  // transcribed. Called again after that didn't work, it tries again.
  readonly finish = async () => {
    const { recording } = this;
    if (!recording || this.now.phase === DictationPhases.TRANSCRIBING) return;
    if (this.now.phase === DictationPhases.OFF || this.now.phase === DictationPhases.STARTING) {
      this.cancel();
      return;
    }
    this.change({ phase: DictationPhases.TRANSCRIBING, note: undefined });
    await recording.finish();
    if (this.recording !== recording) return;
    const words = await recording.words();
    if (this.recording !== recording) return;
    if (words !== undefined) {
      this.end(words === '' ? { note: DictationNoteKinds.NO_SPEECH } : { words });
      return;
    }
    // The app has removed the model by now if it was corrupted (see SpeechProcess).
    const { state } = await window.speech.modelStatus();
    if (this.recording === recording) this.change({ phase: DictationPhases.STUCK, note: state === 'ready' ? DictationNoteKinds.NOT_TRANSCRIBED : DictationNoteKinds.MODEL_CORRUPTED });
  };

  // Turns the microphone off, if it's on, and discards what you said.
  readonly cancel = () => {
    this.recording?.stop();
    this.end({});
  };

  readonly closeNote = () => {
    this.change({ note: undefined });
  };

  // Lets go of what you said, leaving a note, or the words for the box, when there are any.
  private end({ note, words = '' }: Partial<State>) {
    this.recording = undefined;
    this.shownSeconds = 0;
    this.change({ phase: DictationPhases.OFF, note, words });
  }

  // Why the microphone couldn't be turned on, by what the browser says (error).
  private static whyNot(error: unknown): DictationNoteKind {
    console.error("Couldn't turn on the microphone:", error);
    const name = error instanceof DOMException ? error.name : '';
    if (name === 'NotFoundError') return DictationNoteKinds.NO_MICROPHONE;
    return name === 'NotAllowedError' ? DictationNoteKinds.BLOCKED_MICROPHONE : DictationNoteKinds.MICROPHONE_FAILED;
  }

  // Draws the time again once another second has gone by.
  private readonly tick = () => {
    const seconds = this.recording?.seconds() ?? 0;
    if (seconds === this.shownSeconds) return;
    this.shownSeconds = seconds;
    this.change({});
  };

  private change(what: Partial<State>) {
    this.now = { ...this.now, ...what };
    this.changes.notify();
  }
}
