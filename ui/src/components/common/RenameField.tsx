import { useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent } from 'react';

// The longest name you can type, in characters.
const MAX_LENGTH = 100;

// The field a name in the sidebar or a table turns into while you rename it, such as a tab's
// or a project's (currentName), holding the name with all of it selected, so typing replaces
// it. Enter, or clicking away, keeps the new name and calls onRename(name); Escape calls
// onCancel and keeps the old one. A name that's empty once its spaces at either end are
// gone, or the same as before, changes nothing, as if cancelled. currentName also names
// the field for screen readers, as "Rename Session 1".
//
// Its look: just the text, 14px in near-black, or in a table's row (inTable) 13px medium, as
// the names are there, with no box, no outline and no background of its own, so the name looks
// edited in place. At 13px it keeps a pixel under it, without which its letters would move down
// one as the field opens. With roomAtEnd it stops 36px short of the row's end, clear of what's
// there, such as a tab's time.
//
// The selected name is in the light selection blue (selection), 25% of the working
// blue, its letters staying near-black, as a Mac shows a selection, rather than in
// Windows' solid blue with white letters, as the user picked in a design review. And a
// name too long for the field stays at its start, where the field would scroll to the
// end of what's selected and the name would jump left as the field opened.
interface RenameFieldProps {
  currentName: string;
  roomAtEnd?: boolean;
  inTable?: boolean;
  onRename: (name: string) => void;
  onCancel: () => void;
}

export function RenameField({ currentName, roomAtEnd, inTable, onRename, onCancel }: RenameFieldProps) {
  const [draft, setDraft] = useState(currentName);
  // Escape ends the editing, and the blur that comes with it mustn't keep the draft.
  const cancelled = useRef(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setDraft(event.target.value);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    input.select();
    input.scrollLeft = 0;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelled.current = true;
      onCancel();
    }
  }

  function handleBlur() {
    if (cancelled.current) return;
    const name = draft.trim();
    if (name && name !== currentName) onRename(name);
    else onCancel();
  }

  return (
    <input
      autoFocus
      aria-label={`Rename ${currentName}`}
      maxLength={MAX_LENGTH}
      value={draft}
      onChange={handleChange}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className={`h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-foreground outline-none selection:bg-selection selection:text-foreground ${inTable ? 'pb-px text-control font-medium' : 'text-label'} ${roomAtEnd ? 'pr-[36px]' : ''}`}
    />
  );
}
