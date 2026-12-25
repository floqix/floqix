import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent, Ref } from 'react';

// The field for the most sessions that may run at the same time (value), its digits. What
// you type goes to onType, and the up and down arrow keys change the number by one, through
// onStep. Its number is selected as it takes the focus, so what you type replaces it, and a
// click in it goes to onPress too. A line outside it, by its id (noteId), says what the
// limit does, or how to fix a number that can't be saved (wrong).
//
// Its look: New project's field (see NewProjectDialog), 32px tall and 56px wide, with a red
// edge while its number can't be saved. The number is near-black, or grey while the radio
// button it belongs to isn't selected (quiet), and fades to 60%, as the radio buttons do,
// while the limit can't be set (disabled).
interface NumberFieldProps {
  ref: Ref<HTMLInputElement>;
  noteId: string;
  value: string;
  quiet: boolean;
  wrong: boolean;
  disabled: boolean;
  onPress: () => void;
  onType: (typed: string) => void;
  onStep: (by: 1 | -1) => void;
}

export function NumberField({ ref, noteId, value, quiet, wrong, disabled, onPress, onType, onStep }: NumberFieldProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onType(event.target.value);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    event.currentTarget.select();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    onStep(event.key === 'ArrowUp' ? 1 : -1);
  }

  // The first click selects the number, where the browser would put the cursor beside it, so
  // that typing 5 over a 3 made 35.
  function handleMouseDown(event: MouseEvent<HTMLInputElement>) {
    onPress();
    if (document.activeElement === event.currentTarget) return;
    event.preventDefault();
    event.currentTarget.focus();
  }

  return (
    <input
      ref={ref}
      value={value}
      disabled={disabled}
      onChange={handleChange}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      aria-label="Max concurrent sessions"
      aria-invalid={wrong || undefined}
      aria-describedby={noteId}
      className={`h-8 w-14 rounded-md border border-transparent bg-field px-3 py-1 text-label tabular-nums outline-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive ${quiet ? 'text-muted-foreground' : 'text-foreground'}`}
    />
  );
}
