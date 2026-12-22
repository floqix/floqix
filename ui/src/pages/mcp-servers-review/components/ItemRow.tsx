import type { ReactNode } from 'react';
import { BookOpen, Servers } from '@mynaui/icons-react';

// The mark before a row in a list of both kinds (see kind): a book for a skill, as the
// Skills page shows when it has none, and a rack of servers for an MCP server.
const KIND_MARKS = { skill: BookOpen, server: Servers };

// A row in a demo's list, drawn as the Skills page draws a skill's (SkillRow): its name,
// a line under it (line), what it adds at its right (status), such as how many tools an
// MCP server gives Claude, and, in a list of both kinds, the mark of its kind before it
// (kind). A click opens its details, or closes them while they're open (selected),
// through onSelect.
//
// Its look is SkillRow's: 8px in and 10px above and below, 8px corners, the name in 13px
// medium near-black and the line under it in 11px grey, the 4% fill while pointed at,
// focused or open. The mark is a 16px grey icon, and it and the status sit 12px from the
// words.
interface ItemRowProps {
  name: string;
  line: string;
  status?: ReactNode;
  kind?: keyof typeof KIND_MARKS;
  selected: boolean;
  onSelect: () => void;
}

export function ItemRow({ name, line, status, kind, selected, onSelect }: ItemRowProps) {
  const Mark = kind ? KIND_MARKS[kind] : undefined;

  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      aria-expanded={selected}
      onClick={handleClick}
      className={[
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      {Mark && <Mark size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
      <div className="min-w-0 flex-1">
        <p className="truncate text-control font-medium text-foreground">{name}</p>
        <p className="truncate text-caption text-muted-foreground">{line}</p>
      </div>
      {status}
    </button>
  );
}
