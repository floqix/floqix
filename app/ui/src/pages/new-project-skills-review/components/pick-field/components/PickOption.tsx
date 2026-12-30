import { Check, CornerDownLeft } from '@mynaui/icons-react';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';

// One of what there is to pick (item), drawn as a skill in the list of a chat's + menu: its name with
// what it's for after it, truncated, and at its end a check once it's picked, or on the active row,
// what Enter or a click does. One whose folder is gone says so, and can't be picked.
interface PickOptionProps {
  id: string;
  item: DemoCustomization;
  picked: boolean;
  active: boolean;
  onPick: (item: DemoCustomization) => void;
  onPoint: (id: string) => void;
}

export function PickOption({ id, item, picked, active, onPick, onPoint }: PickOptionProps) {
  function handleClick() {
    if (!item.gone) onPick(item);
  }

  function handlePointerMove() {
    if (!item.gone) onPoint(item.id);
  }

  return (
    <li
      id={id}
      role="option"
      aria-selected={picked}
      aria-disabled={item.gone}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      className={`flex h-8 min-w-0 shrink-0 cursor-default items-center gap-2 rounded-md px-2 text-control select-none ${active ? 'bg-interactive-hover' : ''}`}
    >
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className={`max-w-3/5 shrink-0 truncate ${item.gone ? 'text-passive' : 'text-foreground'}`}>{item.name}</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">{item.gone ? "Its folder isn't there anymore." : item.description}</span>
      </span>
      {active && (
        <span className="flex shrink-0 items-center gap-1 text-small text-muted-foreground">
          <CornerDownLeft size={12} aria-hidden="true" />
          {picked ? 'Remove' : 'Pick'}
        </span>
      )}
      {picked && !active && <Check size={14} aria-label="Picked" className="shrink-0 text-foreground" />}
    </li>
  );
}
