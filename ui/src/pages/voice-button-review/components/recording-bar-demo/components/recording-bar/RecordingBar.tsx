import { useEffect, useRef } from 'react';
import { Check, Spinner, X } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { DemoTextBox } from '../../../../lib/demoTextBox';
import { Waveform } from './components/Waveform';

// The bar that takes the row under the text while you speak (box): at its start an ✕ that
// throws away what you said, then the waveform of your voice and for how long you've been
// speaking, and at its end, where the send button was, a ✓ that puts what you said in the
// box, with a spinner in its place until it's there. The ✕ is drawn as the + is (see
// AddButton), and the ✓ as the send button is.
//
// Turned on from the keyboard, the microphone goes with the row, and the focus with it, so
// the ✓ takes it, for the same key to finish.
interface RecordingBarProps {
  box: DemoTextBox;
}

export function RecordingBar({ box }: RecordingBarProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const finishing = box.dictation.phase() === 'finishing';
  const seconds = Math.floor(box.dictation.time() / 1000);
  const doneRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document.activeElement === document.body) doneRef.current?.focus();
  }, []);

  // Each takes the focus, and then goes with the bar, so the cursor goes back in the box.
  function handleCancel() {
    box.cancel();
    box.focus();
  }

  function handleDone() {
    box.finish();
    box.focus();
  }

  return (
    <div className="flex items-center gap-1.5 px-3 pb-3">
      <button
        type="button"
        aria-label="Throw away what you said"
        title="Throw away what you said"
        onClick={handleCancel}
        className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-chat-muted outline-none select-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
      >
        <X size={14} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1 px-1">
        <Waveform dictation={box.dictation} />
      </div>
      <span className="shrink-0 px-1 text-small text-chat-muted tabular-nums">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </span>
      <button
        ref={doneRef}
        type="button"
        aria-label="Put what you said in the box"
        title="Put what you said in the box"
        disabled={finishing}
        onClick={handleDone}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-button-edge bg-button text-on-dark shadow-control transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none [--button-color:var(--color-primary)] hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active disabled:pointer-events-none motion-reduce:transition-none"
      >
        {finishing ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        ) : (
          <Check size={14} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
