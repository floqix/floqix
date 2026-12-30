import type { ChangeEvent, KeyboardEvent } from 'react';
import { Search } from '@mynaui/icons-react';

// The search over the skills to pick from (label says over how many), always in sight, as in the
// skills list of a chat's + menu, whose look it has. What's typed (query) goes to onQueryChange.
// Escape clears it, and only then closes what it's in. Enter does nothing, as the form it's in
// would otherwise create the project.
interface SearchFieldProps {
  label: string;
  query: string;
  onQueryChange: (query: string) => void;
}

export function SearchField({ label, query, onQueryChange }: SearchFieldProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onQueryChange(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.preventDefault();
    if (event.key !== 'Escape' || !query) return;
    event.preventDefault();
    onQueryChange('');
  }

  return (
    <label className="relative block min-w-0">
      <Search size={14} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-passive" />
      <input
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
