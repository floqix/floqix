import { Plus } from '@mynaui/icons-react';
import { AvailableWords } from '../../../lib/availableWords';
import type { AvailableItem } from '../../../lib/interfaces/AvailableItem';
import { ItemStatus } from '../../ItemStatus';

const ROW = 'flex h-8 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left text-control';

// A skill, an MCP server or a plugin (item) on a line of its own, drawn as the rows of the
// menu that / opens in the description are (see SlashCommandRow): its name, what it's for or
// what it runs in grey, truncated to the row, and at its end how it's doing (ItemStatus). A
// skill's row, which ends in a +, names it in the description (onPick), and says so once
// it's there (named). Under a server that needs a look is why, and Check again (onCheck).
interface AvailableRowProps {
  item: AvailableItem;
  named: boolean;
  onPick: () => void;
  onCheck: () => void;
}

export function AvailableRow({ item, named, onPick, onCheck }: AvailableRowProps) {
  const words = (
    <span className="flex min-w-0 flex-1 items-baseline gap-2">
      <span className="max-w-3/5 shrink-0 truncate text-foreground">{AvailableWords.name(item)}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{item.description}</span>
    </span>
  );

  if (item.kind === 'skill') {
    return (
      <button type="button" onClick={onPick} className={`${ROW} cursor-pointer outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover`}>
        {words}
        {named ? (
          <span className="shrink-0 text-small text-passive">In the description</span>
        ) : (
          <Plus size={14} aria-label="Add to the description" className="shrink-0 text-muted-foreground" />
        )}
      </button>
    );
  }

  return (
    <div className="flex flex-col">
      <div className={ROW}>
        {words}
        <ItemStatus item={item} />
      </div>
      {item.help && (
        <p className="px-2 pb-1.5 text-small-relaxed text-muted-foreground">
          {item.help}{' '}
          <button type="button" onClick={onCheck} className="cursor-pointer text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover">
            Check again
          </button>
        </p>
      )}
    </div>
  );
}
