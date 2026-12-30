import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { CopyStatus } from './CopyStatus';
import { PlaceIcon } from './PlaceIcon';
import { ResyncOneButton } from './ResyncOneButton';
import { SyncIcon } from './SyncIcon';

// A project and how its copy of a skill is (copy), as a line of a list: the state's icon, the
// project's name with where it is, the state in words under it, and at the end Resync, where it
// would do something (onResync), unless a button over the list does just the same (alone). Pressing
// Resync moves the focus to the line, as the button goes.
interface ProjectLineProps {
  copy: SkillCopy;
  alone?: boolean;
  onResync: () => void;
}

export function ProjectLine({ copy, alone = false, onResync }: ProjectLineProps) {
  return (
    <li
      data-sync-area
      tabIndex={-1}
      className="flex min-w-0 items-center gap-2.5 rounded-md py-1.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex h-5 items-center self-start">
        <SyncIcon state={copy.state} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-control font-medium text-foreground">{copy.project.name}</span>
          <PlaceIcon host={copy.project.host} />
        </span>
        <CopyStatus copy={copy} />
      </span>
      {copy.state.needsResync && !alone && <ResyncOneButton copy={copy} onResync={onResync} />}
    </li>
  );
}
