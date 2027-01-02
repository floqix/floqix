import { useEffect, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import type { ButtonKind } from '../lib/button-kind/buttonKind';
import { ClickRing } from '../lib/clickRing';
import { Press } from '../lib/press';
import type { PressLook } from '../lib/press-look/pressLook';

// One of the app's filled buttons (kind), to press, which answers as an option of the review has it
// (look). In an option, it shows as pressed for 120ms at least, however quick the click, and with
// Enter as well as Space (see Press); it stops as the pointer slides off it, where letting go clicks
// nothing, and shows it again as the pointer slides back. label names a button that's only an icon.
// While what it does is under way (busy), it's faded and takes no clicks, but keeps the keyboard
// focus. onPress is called as it's clicked.
interface PressButtonProps {
  look: PressLook;
  kind: ButtonKind;
  label?: string;
  busy?: boolean;
  onPress?: () => void;
  children: ReactNode;
}

export function PressButton({ look, kind, label, busy = false, onPress, children }: PressButtonProps) {
  const [pressed, setPressed] = useState(false);
  const [press] = useState(() => new Press(setPressed));

  useEffect(() => press.cancel, [press]);

  function handlePointerDown(event: PointerEvent) {
    if (event.button === 0) press.start();
  }

  function handlePointerUp() {
    press.end();
  }

  // Only while the mouse is down, as it leaves after a quick tap too.
  function handlePointerLeave(event: PointerEvent) {
    if (event.buttons !== 0) press.cancel();
  }

  // Back on the button that it went down on, which the browser still holds as active.
  function handlePointerEnter(event: PointerEvent) {
    if (event.buttons !== 0 && event.currentTarget.matches(':active')) press.start();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!busy && !event.repeat && (event.key === 'Enter' || event.key === ' ')) press.start();
  }

  function handleKeyUp() {
    press.end();
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) return;
    if (look.rings) ClickRing.show(event.currentTarget);
    onPress?.();
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={busy || undefined}
      data-pressed={look.holds && pressed ? true : undefined}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={press.cancel}
      onPointerLeave={handlePointerLeave}
      onPointerEnter={handlePointerEnter}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={press.cancel}
      onClick={handleClick}
      className={`${look.className} ${kind.className}`}
    >
      {children}
    </button>
  );
}
