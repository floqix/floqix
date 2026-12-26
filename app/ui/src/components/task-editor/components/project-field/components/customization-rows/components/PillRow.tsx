import { useId, useState, type ReactNode } from 'react';

// How many pills show before the rest is folded away.
const SHOWN = 8;

// A row of what a task's project gives Claude of one kind (items), under the project: the
// kind (title), such as Skills, then a pill for each (pill). Past eight, a quiet button at
// their end says how many more there are and brings them out, or folds them away again,
// unless there's only one more. With none, there's no row.
//
// Its look: the title in 13px grey, as Project over it, and the pills beside it, 6px apart,
// wrapping, in the two columns of the grid it's in.
interface PillRowProps<Item> {
  title: string;
  items: Item[];
  pill: (item: Item) => ReactNode;
}

export function PillRow<Item>({ title, items, pill }: PillRowProps<Item>) {
  const titleId = useId();
  const [allShown, setAllShown] = useState(false);
  const folds = items.length > SHOWN + 1;

  if (items.length === 0) return null;

  function handleToggle() {
    setAllShown(!allShown);
  }

  return (
    <div role="group" aria-labelledby={titleId} className="col-span-2 grid grid-cols-subgrid">
      <span id={titleId} className="flex h-6 items-center text-control text-muted-foreground">
        {title}
      </span>
      <div className="flex min-w-0 flex-wrap gap-1.5">
        {(folds && !allShown ? items.slice(0, SHOWN) : items).map(pill)}
        {folds && (
          <button
            type="button"
            aria-expanded={allShown}
            onClick={handleToggle}
            className="flex h-6 cursor-pointer items-center rounded-full px-2 text-small text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {allShown ? 'Show less' : `Show ${items.length - SHOWN} more`}
          </button>
        )}
      </div>
    </div>
  );
}
