import { X } from '@mynaui/icons-react';
import { CustomizationKinds } from '../../../lib/customization-kind/customizationKinds';
import { CopyStates } from '../../../lib/copy-state/copyStates';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import type { ProjectCopy } from '../../../lib/interfaces/ProjectCopy';
import { CopyIcon } from '../../CopyIcon';

// Something you've picked (item), in the field: its name, what it is after that when it isn't a
// skill, and an ✕ that takes it off (onRemove). The icon of its copy goes first, unless that's
// synced, as then there's nothing to look at (copy).
interface PickTokenProps {
  item: DemoCustomization;
  copy?: ProjectCopy;
  onRemove: (item: DemoCustomization) => void;
}

export function PickToken({ item, copy, onRemove }: PickTokenProps) {
  const shownCopy = copy && copy.state !== CopyStates.SYNCED ? copy : undefined;

  function handleRemove() {
    onRemove(item);
  }

  return (
    <span className="flex h-6 max-w-full min-w-0 cursor-default items-center gap-1 rounded-full bg-secondary pr-1 pl-2 text-small text-foreground">
      {shownCopy && (
        <>
          <CopyIcon state={shownCopy.state} />
          <span className="sr-only">{shownCopy.state.label}</span>
        </>
      )}
      <span className="truncate">{item.name}</span>
      {item.kind !== CustomizationKinds.SKILL && <span className="shrink-0 text-muted-foreground">{item.kind.one}</span>}
      <button
        type="button"
        aria-label={`Remove ${item.name}`}
        onClick={handleRemove}
        className="grid size-4 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:bg-interactive-active hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X size={12} aria-hidden="true" />
      </button>
    </span>
  );
}
