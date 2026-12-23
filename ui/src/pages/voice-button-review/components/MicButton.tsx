import { useRef, type MouseEvent } from 'react';
import { Microphone, Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { DemoTextBox } from '../lib/demoTextBox';
import { FrameLoop } from '../lib/frameLoop';

// The button's look in each state, kept whole for Tailwind to find: at rest beside the send
// button, the quiet round button of the + (see AddButton); at rest in the send button's
// place, the send button's own; and while it listens, a filled button in the accent blue.
const QUIET =
  'relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] aria-disabled:pointer-events-none motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';
const FILLED =
  'relative inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-button-edge bg-button text-on-dark shadow-control transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active aria-disabled:pointer-events-none motion-reduce:transition-none';
const MAIN = `${FILLED} [--button-color:var(--color-primary)]`;
const LISTENING = `${FILLED} [--button-color:var(--color-accent-blue)]`;

// How far the ring reaches past the button at the voice's loudest, as a share of the
// button's size: 5px on each side, which the 6px to the send button leaves room for.
const RING_REACH = 0.36;

// The microphone under a demo's text box (box): a click turns it on, and another turns it
// off, leaving what you said in the box. While it listens, it's blue, and a paler ring grows
// and shrinks around it with your voice, so you can see that it hears you; the ring goes the
// moment you stop it. Then a spinner takes its place until the last words have settled,
// when it takes no presses but keeps the focus, for whoever works it from the keyboard.
//
// With main, it takes the send button's place, and its near-black fill at rest.
interface MicButtonProps {
  box: DemoTextBox;
  main?: boolean;
}

export function MicButton({ box, main = false }: MicButtonProps) {
  const ring = useRef<HTMLSpanElement>(null);
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const phase = box.dictation.phase();
  FrameLoop.useFrameLoop(() => {
    if (ring.current) ring.current.style.transform = `scale(${1 + RING_REACH * box.dictation.level()})`;
  }, phase === 'listening');

  // A click leaves the focus on the button, so the cursor goes back in the box, for Escape
  // and Enter to work there. From the keyboard, which clicks with no mouse button (detail),
  // the focus stays, so that the same key turns the microphone off again.
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (phase === 'off') box.listen();
    else if (phase === 'listening') box.finish();
    if (event.detail > 0) box.focus();
  }

  const look = main ? MAIN : QUIET;
  const label = phase === 'listening' ? 'Stop the microphone' : 'Speak your prompt';
  return (
    <span className="relative inline-flex shrink-0">
      {phase === 'listening' && <span ref={ring} aria-hidden="true" className="absolute inset-0 rounded-full bg-accent-blue opacity-30" />}
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-disabled={phase === 'finishing' || undefined}
        onClick={handleClick}
        className={phase === 'listening' ? LISTENING : look}
      >
        {phase === 'finishing' ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        ) : (
          <Microphone size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        )}
      </button>
    </span>
  );
}
