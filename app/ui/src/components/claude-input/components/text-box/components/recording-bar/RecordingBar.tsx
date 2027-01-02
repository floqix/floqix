import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Check, Spinner, X } from '@mynaui/icons-react';
import type { Dictation } from '@/components/claude-input/lib/dictation/dictation';
import { LoopAnimation } from '@/lib/loopAnimation';
import { Waveform } from './components/Waveform';

// The bar that takes the place of the row under the text while you dictate (dictation):
// at its start an ✕, which cancels it, as Escape does, then the waveform of your voice
// and for how long you've been speaking, and at its end, in the send button's place, a ✓,
// which finishes it and inserts what you said into the box, with a spinner in its place
// until it's there. The ✕ looks as the + does (see AddButton), and the ✓ as the send
// button does.
//
// Turned on from the keyboard, the microphone's button goes, and the focus with it, so the ✓
// takes it, for the same key to finish, pressed again rather than still held down. Either
// button goes with the bar, so each hands the focus to the text (onReturnToText).
interface RecordingBarProps {
  dictation: Dictation;
  onReturnToText: () => void;
}

export function RecordingBar({ dictation, onReturnToText }: RecordingBarProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const doneRef = useRef<HTMLButtonElement>(null);
  const transcribing = dictation.phase().isTranscribing();
  const seconds = dictation.seconds();

  useEffect(() => {
    if (document.activeElement === document.body) doneRef.current?.focus();
  }, []);

  function handleCancel() {
    dictation.cancel();
    onReturnToText();
  }

  function handleDone() {
    void dictation.finish();
    onReturnToText();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
    if (event.key !== 'Escape') return;
    event.preventDefault();
    handleCancel();
  }

  return (
    <div role="group" aria-label="Dictation" onKeyDown={handleKeyDown} className="flex items-center gap-1.5 px-3 pb-3">
      <button
        type="button"
        aria-label="Cancel dictation"
        title="Cancel dictation"
        onClick={handleCancel}
        className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
      >
        <X size={14} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1 px-1">
        <Waveform dictation={dictation} />
      </div>
      <span className="shrink-0 px-1 text-small text-chat-muted tabular-nums">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </span>
      <button
        ref={doneRef}
        type="button"
        aria-label="Finish dictation"
        title="Finish dictation"
        disabled={transcribing}
        onClick={handleDone}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-button-edge bg-button text-on-dark shadow-control transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none [--button-color:var(--color-primary)] hover:border-button-hover-edge hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-pressed:border-button-active-edge data-pressed:bg-button-active data-pressed:transition-[color,box-shadow,opacity] disabled:pointer-events-none motion-reduce:transition-none"
      >
        {transcribing ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        ) : (
          <Check size={14} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
