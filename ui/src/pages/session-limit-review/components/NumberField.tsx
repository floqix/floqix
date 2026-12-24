import { useEffect, useRef, type ChangeEvent, type KeyboardEvent, type MouseEvent } from 'react';

const LOWEST = 1;
const HIGHEST = 99;

// As New project's fields look (see NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 rounded-md border border-transparent bg-field px-3 py-1 text-label tabular-nums outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';

// The number field for the most concurrent sessions (value). It takes only digits, two at
// most, and the up and down arrow keys change the number by one, from 1 to 99. The first
// click in it selects the number, so what you type replaces it, and tells onPress. It also
// starts with its number selected where a click has just shown it (startSelected). When its
// number can't be saved (wrong), it takes the focus, so you can fix it. Changes go to
// onChange. Its label is the one with its id, or for screen readers only, label, and the
// line under the setting describes it (noteId).
//
// Its look: New project's field, 32px tall and 56px wide, or 112px where it says something
// in grey while it's empty (placeholder), with a red edge while its number can't be saved.
// Its number is near-black, or grey while the radio button it belongs to isn't selected
// (quiet).
interface NumberFieldProps {
  id?: string;
  label?: string;
  noteId: string;
  value: string;
  placeholder?: string;
  quiet?: boolean;
  wrong: boolean;
  startSelected?: boolean;
  onPress?: () => void;
  onChange: (value: string) => void;
}

export function NumberField({ id, label, noteId, value, placeholder, quiet = false, wrong, startSelected = false, onPress, onChange }: NumberFieldProps) {
  const ref = useRef<HTMLInputElement>(null);

  // Two effects, as a number you've begun to fix isn't wrong any more, which mustn't select
  // it again under what you type.
  useEffect(() => {
    if (startSelected) ref.current?.select();
  }, [startSelected]);

  useEffect(() => {
    if (wrong) ref.current?.select();
  }, [wrong]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value.replace(/\D/g, '').slice(0, String(HIGHEST).length));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const next = Number(value) + (event.key === 'ArrowUp' ? 1 : -1);
    onChange(String(Math.min(HIGHEST, Math.max(LOWEST, next))));
  }

  // The browser would put the cursor beside the number, where typing 5 after a 3 makes 35.
  function handleMouseDown(event: MouseEvent<HTMLInputElement>) {
    onPress?.();
    if (document.activeElement === event.currentTarget) return;
    event.preventDefault();
    event.currentTarget.select();
  }

  return (
    <input
      ref={ref}
      id={id}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      placeholder={placeholder}
      aria-label={label}
      aria-invalid={wrong || undefined}
      aria-describedby={noteId}
      className={`${FIELD} ${placeholder ? 'w-28' : 'w-14'} ${quiet ? 'text-muted-foreground' : 'text-foreground'}`}
    />
  );
}
