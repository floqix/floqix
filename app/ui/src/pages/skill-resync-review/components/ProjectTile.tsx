import type { MouseEvent } from 'react';
import { Refresh } from '@mynaui/icons-react';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { FocusAfterResync } from '../lib/focusAfterResync';
import { CopyStatus } from './CopyStatus';
import { PlaceIcon } from './PlaceIcon';
import { SyncIcon } from './SyncIcon';

// A project and how its copy of a skill is (copy), as a tile of a grid under the skill's row: as a
// ProjectLine is, with an icon alone for its Resync (onResync), as several sit side by side.
interface ProjectTileProps {
  copy: SkillCopy;
  onResync: () => void;
}

export function ProjectTile({ copy, onResync }: ProjectTileProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onResync();
    FocusAfterResync.keep(event.currentTarget);
  }

  return (
    <li data-sync-area tabIndex={-1} className="flex min-w-0 items-start gap-2 rounded-md py-1 outline-none focus-visible:outline-2 focus-visible:outline-ring">
      <span className="flex h-5 items-center">
        <SyncIcon state={copy.state} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-control font-medium text-foreground">{copy.project.name}</span>
          <PlaceIcon host={copy.project.host} />
        </span>
        <CopyStatus copy={copy} />
      </span>
      {copy.state.needsResync && (
        <button
          type="button"
          aria-label={`${copy.state.action}: ${copy.project.name}`}
          title={`${copy.state.action}: ${copy.project.name}`}
          onClick={handleClick}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md bg-secondary text-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Refresh size={14} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
