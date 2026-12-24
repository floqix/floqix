import type { ChangeEvent, SyntheticEvent } from 'react';
import type { TextBlock } from '../../../lib/interfaces/TextBlock';

// A piece of the description's text (block), between its images, which says what's typed
// in it (onType) and where its cursor is (onCursor), as it moves, as you leave the field and
// as you paste. With startsHere, the cursor goes in it as it appears.
interface TextBlockFieldProps {
  block: TextBlock;
  startsHere: boolean;
  onType: (id: number, text: string) => void;
  onCursor: (id: number, at: number) => void;
}

export function TextBlockField({ block, startsHere, onType, onCursor }: TextBlockFieldProps) {
  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onType(block.id, event.target.value);
  }

  function handleCursorMove(event: SyntheticEvent<HTMLTextAreaElement>) {
    onCursor(block.id, event.currentTarget.selectionStart);
  }

  return (
    <textarea
      aria-label="Description"
      autoFocus={startsHere}
      rows={1}
      value={block.text}
      onChange={handleChange}
      onSelect={handleCursorMove}
      onBlur={handleCursorMove}
      onPaste={handleCursorMove}
      className="w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content selection:bg-selection selection:text-foreground"
    />
  );
}
