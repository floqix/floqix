import type { MouseEvent } from 'react';
import { Microphone } from '@mynaui/icons-react';

// The microphone beside the send button, which starts dictation, and with it turns the
// row under the text into the recording bar (see RecordingBar). It calls onDictate,
// saying whether it was clicked with the mouse, as the cursor then goes back in the text,
// or pressed from the keyboard.
//
// Its look is that of the + at the row's other end (see AddButton): a quiet round 28px
// button with Myna's microphone at 15px, in the chat's grey, which turns near-black while
// pointed at.
interface MicButtonProps {
  onDictate: (withMouse: boolean) => void;
}

export function MicButton({ onDictate }: MicButtonProps) {
  // The keyboard clicks a button with no mouse button pressed (detail).
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onDictate(event.detail > 0);
  }

  return (
    <button
      type="button"
      aria-label="Dictate your prompt"
      title="Dictate your prompt"
      onClick={handleClick}
      className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
    >
      <Microphone size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </button>
  );
}
