import { useRef } from 'react';
import { AgeInWords } from '@/components/common/AgeInWords';
import { CopyStatus } from '@/components/CopyStatus';
import { HostName } from '@/components/HostName';
import { ResyncButton } from '@/components/ResyncButton';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import { SyncWords } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/syncWords';
import { ProjectHostIcon } from './ProjectHostIcon';

// A project's row in the Projects tab's table (copy): its name, the host it's on, while the table
// has a column for it (showsHost), how its copy is (CopyStatus), when it was last synced, and Resync
// (ResyncButton) where that would put the copy right, which has yours copied there again (onResync).
// The button goes as that starts, so the row takes the focus from it, for the keyboard to go on from
// there and a screen reader to say how the copy is.
//
// Its look is a row's of the Projects page: a hairline under it, tinted 4% as you point at it, or
// while it has the keyboard's focus, with the name in 13px medium near-black, truncated where it's
// long, and all of it as you point at it. It's 44px tall, or taller where the status takes more
// lines. In a narrow table, the host is an icon after the name (ProjectHostIcon), and when it was
// last synced is in the status.
interface CopyRowProps {
  copy: ProjectCopy;
  showsHost: boolean;
  onResync: () => void;
}

export function CopyRow({ copy, showsHost, onResync }: CopyRowProps) {
  const rowRef = useRef<HTMLTableRowElement>(null);
  const { project, host, state, syncedAt } = copy;

  function handleResync() {
    rowRef.current?.focus({ preventScroll: true });
    onResync();
  }

  return (
    <tr ref={rowRef} tabIndex={-1} className="h-11 border-b border-divider outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover">
      <td className="py-1.5 pl-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span title={project.name} className="truncate text-control font-medium text-foreground">
            {project.name}
          </span>
          <span className="@xl:hidden">
            <ProjectHostIcon host={host} />
          </span>
        </span>
      </td>
      {showsHost && (
        <td className="overflow-hidden pl-1.5 @max-xl:invisible">
          <HostName host={host} />
        </td>
      )}
      <td className="py-1.5 pl-1.5">
        <CopyStatus copy={copy} inTable />
      </td>
      <td className="overflow-hidden pl-1.5 @max-xl:invisible">
        <AgeInWords at={syncedAt} />
      </td>
      <td className="pr-1 text-right">{state.needsResync && <ResyncButton state={state} name={SyncWords.nameOf(copy)} onResync={handleResync} />}</td>
    </tr>
  );
}
