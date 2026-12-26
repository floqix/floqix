import { Plus } from '@mynaui/icons-react';
import { AvailableWords } from '../../../lib/availableWords';
import type { AvailableItem } from '../../../lib/interfaces/AvailableItem';
import { ItemStatus } from '../../ItemStatus';

const ROW = 'flex w-full min-w-0 items-start gap-3 rounded-md px-2 py-2 text-left';

// A skill, an MCP server or a plugin (item) in the side panel, drawn as the Skills page's rows
// are (see SkillRow), but with all of what it's for, or of what it runs, under its name, as
// nothing opens to say the rest. At its end is how it's doing (ItemStatus). A skill's row,
// which ends in a +, names it in the description (onPick), and says so once it's there
// (named). A server that needs a look says why under it, with Check again (onCheck).
interface DetailRowProps {
  item: AvailableItem;
  named: boolean;
  onPick: () => void;
  onCheck: () => void;
}

export function DetailRow({ item, named, onPick, onCheck }: DetailRowProps) {
  const words = (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-control font-medium break-words text-foreground">{AvailableWords.name(item)}</span>
      <span className="text-caption-snug break-words text-muted-foreground">{item.description}</span>
    </span>
  );

  if (item.kind === 'skill') {
    return (
      <button type="button" onClick={onPick} className={`${ROW} cursor-pointer outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover`}>
        {words}
        <span className="flex h-5 shrink-0 items-center">
          {named ? (
            <span className="text-small text-passive">In the description</span>
          ) : (
            <Plus size={14} aria-label="Add to the description" className="text-muted-foreground" />
          )}
        </span>
      </button>
    );
  }

  return (
    <div>
      <div className={ROW}>
        {words}
        <span className="flex h-5 shrink-0 items-center">
          <ItemStatus item={item} />
        </span>
      </div>
      {item.help && (
        <p className="px-2 pb-2 text-small-relaxed text-foreground">
          {item.help}{' '}
          <button type="button" onClick={onCheck} className="cursor-pointer text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover">
            Check again
          </button>
        </p>
      )}
    </div>
  );
}
