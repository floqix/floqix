import { LastActive } from '@/components/projects-page/components/LastActive';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { CopyStatus } from './CopyStatus';
import { PlaceIcon } from './PlaceIcon';
import { ResyncOneButton } from './ResyncOneButton';
import { SyncIcon } from './SyncIcon';

// The projects a skill is copied to (copies), as the Projects page's table lists them: each one's
// name, its host, how its copy is, when it was last synced, and Resync where it would do something
// (onResync). Where there's no room for them all, its host is an icon after the name, and when it
// was synced goes after its state.
interface ProjectsTableProps {
  copies: SkillCopy[];
  onResync: (project: string) => void;
}

export function ProjectsTable({ copies, onResync }: ProjectsTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        <col className="w-36 @max-xl:w-0" />
        <col className="w-52 @max-xl:w-44 @max-sm:w-36" />
        <col className="w-24 @max-xl:w-0" />
        <col className="w-20" />
      </colgroup>
      <thead>
        <tr className="h-9 border-b border-border text-small text-muted-foreground">
          <th className="pl-1.5 font-normal">Project</th>
          <th className="overflow-hidden pl-1.5 font-normal @max-xl:invisible">Host</th>
          <th className="pl-1.5 font-normal">Status</th>
          <th className="overflow-hidden pl-1.5 font-normal whitespace-nowrap @max-xl:invisible">Last synced</th>
          <th className="font-normal">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {copies.map((copy) => (
          <ProjectRow key={copy.project.name} copy={copy} onResync={() => onResync(copy.project.name)} />
        ))}
      </tbody>
    </table>
  );
}

// A project's row: 44px tall or more, with a hairline under it, tinted 4% as you point at it.
interface ProjectRowProps {
  copy: SkillCopy;
  onResync: () => void;
}

function ProjectRow({ copy, onResync }: ProjectRowProps) {
  const { project, state, syncedAt } = copy;
  return (
    <tr data-sync-area tabIndex={-1} className="h-11 border-b border-divider outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover">
      <td className="py-1.5 pl-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-control font-medium text-foreground">{project.name}</span>
          <span className="@xl:hidden">
            <PlaceIcon host={project.host} />
          </span>
        </span>
      </td>
      <td className="overflow-hidden pl-1.5 @max-xl:invisible">
        <span className="flex items-center gap-2">
          <project.host.Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className={`truncate text-small ${project.host.local ? 'text-muted-foreground' : 'text-foreground'}`}>{project.host.name}</span>
        </span>
      </td>
      <td className="py-1.5 pl-1.5">
        <span className="flex min-w-0 items-start gap-1.5">
          <span className="flex h-4 items-center">
            <SyncIcon state={state} />
          </span>
          <span className="flex min-w-0 flex-col @max-xl:hidden">
            <span className={`text-small ${state.labelTone}`}>{state.label}</span>
            {state.reason && <span className="text-caption text-muted-foreground first-letter:uppercase">{state.reason}</span>}
          </span>
          <span className="flex min-w-0 flex-col @xl:hidden">
            <CopyStatus copy={copy} />
          </span>
        </span>
      </td>
      <td className="overflow-hidden pl-1.5 @max-xl:invisible">
        <LastActive at={syncedAt} />
      </td>
      <td className="text-right">{state.needsResync && <ResyncOneButton copy={copy} onResync={onResync} />}</td>
    </tr>
  );
}
