import type { MouseEvent } from 'react';
import { ArrowUp, CornerUpRight, Spinner, Square } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';

// The button that sends a message: a 28px circle filled near-black (primary) with
// an edge 13% darker, a faint light line along the top inside and a dark one along
// the bottom (shadow-control), and a white 14px up arrow. Pointing at it lightens
// the fill and its edge, and pressing it lightens them more, without moving it: the
// palette's filled-button shades, as a dialog's buttons have them. While disabled it
// fades to half strength and takes no clicks. A press shows at once, and every other
// change eases over 200ms.
//
// With steer, while Ctrl/Cmd is held to steer a message into Claude's turn, the
// arrow is Myna's corner-up-right. label names what the button does for screen
// readers, such as "Queue message".
//
// With stop, while Claude works and there's nothing to send, it stops Claude
// instead: in place of the arrow, Myna's square at 10px, filled, and a press calls
// onStop rather than sending. While Claude is stopping (stopping), the square
// turns into Myna's spinner at 14px, turning unless the system is set to reduce
// motion; give it disabled then, so it takes no second press.
//
// It submits the form it sits in, so put it inside the form that sends.
// Tailwind only finds class names written out in full, so don't build them
// from variables.
interface SendButtonProps {
  disabled?: boolean;
  steer?: boolean;
  stop?: boolean;
  stopping?: boolean;
  label?: string;
  onStop: () => void;
}

export function SendButton({ disabled, steer = false, stop = false, stopping = false, label = 'Send message', onStop }: SendButtonProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  // Stopping can put text back in the box, which turns this same button into the one that
  // sends before the browser has done what a click on it does, so a press that stops must
  // not submit the form too.
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!stop) return;
    event.preventDefault();
    onStop();
  }

  let icon = <ArrowUp size={14} aria-hidden="true" />;
  if (stop && stopping) {
    icon = (
      <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    );
  } else if (stop) {
    icon = <Square size={10} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" className="fill-current" />;
  } else if (steer) {
    icon = <CornerUpRight size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />;
  }

  return (
    <button
      type={stop ? 'button' : 'submit'}
      aria-label={label}
      disabled={disabled}
      onClick={handleClick}
      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-button-edge bg-button text-on-dark shadow-control transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none [--button-color:var(--color-primary)] hover:border-button-hover-edge hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-pressed:border-button-active-edge data-pressed:bg-button-active data-pressed:transition-[color,box-shadow,opacity] disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none motion-reduce:transition-none"
    >
      {icon}
    </button>
  );
}
