import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import { Library } from '../../../lib/library/library';
import { NoMatch } from '../../NoMatch';
import { PickOptions } from '../lib/pickOptions';
import { PickOption } from './PickOption';

// What there is to pick (items, those that what's typed finds, query), under the field: by kind, each
// under its heading, with a check on those in picks. The active one is the one that Enter picks,
// which is where the keyboard or the pointer went last (onPoint); a click picks one too (onPick). The
// text box keeps the focus, and says which is active by its option's ID (PickOptions).
interface PickListProps {
  id: string;
  items: DemoCustomization[];
  picks: ReadonlySet<string>;
  active?: DemoCustomization;
  query: string;
  onPick: (item: DemoCustomization) => void;
  onPoint: (id: string) => void;
}

export function PickList({ id, items, picks, active, query, onPick, onPoint }: PickListProps) {
  if (items.length === 0) return <NoMatch query={query} />;
  return (
    <ul
      id={id}
      role="listbox"
      aria-label="Skills"
      aria-multiselectable="true"
      className="flex min-h-0 scroll-py-2 flex-col overflow-y-auto overscroll-contain [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
    >
      {Library.groups(items).flatMap((group) => [
        <li key={group.kind.title} role="presentation" className="shrink-0 px-2 pt-2 pb-1 text-micro-wide text-passive first:pt-1">
          {group.kind.title}
        </li>,
        ...group.items.map((item) => (
          <PickOption
            key={item.id}
            id={PickOptions.idOf(id, item)}
            item={item}
            picked={picks.has(item.id)}
            active={item === active}
            onPick={onPick}
            onPoint={onPoint}
          />
        )),
      ])}
    </ul>
  );
}
