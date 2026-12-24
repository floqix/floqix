import type { MouseEvent } from 'react';
import { X } from '@mynaui/icons-react';

// The round button in the top-right corner of an attached file's tile, in the chat's text
// box or on a task's page, that takes the file (name) off the message or the task (onRemove): 20px across, half over the tile's edge, with a 12px cross. Its grey fill
// (18% of near-black on white) darkens to 26% and the cross to near-black on hover, over
// 150ms, and a 2px ring of the box's white keeps it clear of any image under it.
// Keyboard focus shows a 2px grey outline 2px out.
// Screen readers hear "Remove" and the file's name.
interface RemoveButtonProps {
  name: string;
  onRemove: () => void;
}

export function RemoveButton({ name, onRemove }: RemoveButtonProps) {
  // Keeps the cursor in the text: taking a file off shouldn't move it.
  function handleMouseDown(event: MouseEvent<HTMLButtonElement>) {
    if (event.button === 0) event.preventDefault();
  }

  function handleClick() {
    onRemove();
  }

  return (
    <button
      type="button"
      aria-label={`Remove ${name}`}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      className="absolute -top-1.5 -right-1.5 z-10 flex size-5 cursor-pointer items-center justify-center rounded-full bg-tile-remove text-tile-remove-foreground ring-2 ring-card outline-none transition-[background-color,color] duration-150 ease-[ease-out] hover:bg-tile-remove-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <X size={12} stroke={2.25} aria-hidden="true" />
    </button>
  );
}
