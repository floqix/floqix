import type { ChangeEvent, KeyboardEvent, Ref } from 'react';
import { Search } from '@mynaui/icons-react';

// The search over the switches of a project's page (label says what it looks through), always in
// sight. What's typed (query) goes to onQueryChange. Escape clears it, and only then goes back from
// the page. ref is the field, for the tab to put the cursor in.
//
// Its look is that of the search over the skills in a chat's + menu: 28px tall, with 8px corners, a
// 2% near-black fill and no edge until it has the focus, its 14px icon at its left and 13px text.
interface SearchFieldProps {
  ref: Ref<HTMLInputElement>;
  label: string;
  query: string;
  onQueryChange: (query: string) => void;
}

export function SearchField({ ref, label, query, onQueryChange }: SearchFieldProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onQueryChange(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Escape' || query === '') return;
    event.preventDefault();
    onQueryChange('');
  }

  return (
    <label className="relative block min-w-0">
      <Search size={14} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-passive" />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        placeholder={label}
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="h-7 w-full rounded-md border border-transparent bg-field pr-2 pl-8 text-control text-ellipsis text-foreground outline-none placeholder:text-muted-foreground focus:border-border [&::-webkit-search-cancel-button]:appearance-none"
      />
    </label>
  );
}
