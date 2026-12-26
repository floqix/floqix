import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Search } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// The search over a page's list, such as the Skills page's open tab or the Tasks page,
// which says what it searches (label), such as "Search skills": a quiet search icon,
// which opens a field for the words to look for (query, reported through onQueryChange),
// which the page finds in its list. The field stays while it has words; Escape clears it
// and goes back to the icon.
//
// Its look: the quiet icon button, which turns into a 192px field with the icon inside
// it at the left, in faint grey, 28px tall, with 8px corners and the field's 2% fill,
// its edge showing while it has focus.
interface ToolbarSearchProps {
  label: string;
  query: string;
  onQueryChange: (query: string) => void;
}

export function ToolbarSearch({ label, query, onQueryChange }: ToolbarSearchProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  function handleOpen() {
    setOpen(true);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onQueryChange(event.target.value);
  }

  function handleBlur() {
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onQueryChange('');
    setOpen(false);
    requestAnimationFrame(() => toggleRef.current?.focus());
  }

  if (!open && !query) {
    return (
      <IconButton ref={toggleRef} label={label} tooltip={label} onClick={handleOpen}>
        <Search size={14} aria-hidden="true" />
      </IconButton>
    );
  }

  return (
    <label className="relative block w-48 min-w-0 shrink">
      <Search
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-passive"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        // The field only shows once you've asked to search, so it takes the typing.
        autoFocus
        value={query}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="h-7 w-full rounded-md border border-transparent bg-field pr-2 pl-8 text-control text-foreground outline-none placeholder:text-muted-foreground focus:border-border [&::-webkit-search-cancel-button]:appearance-none"
      />
    </label>
  );
}
