import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import { CopyRow } from './CopyRow';

// The Projects tab's table: each project with how its copy is (copies), a row to each (CopyRow), in
// the order given, whose Resync has yours copied there again (onResync). While none of your projects
// is on a host, there's no Host column (showsHosts).
//
// Its look is the Projects page's table: 36px column headers in 12px grey over a hairline, which
// stay at the top as the page scrolls. In a narrow one, the host and when each was last synced have
// no column of their own, and the rows say both in the ones that stay.
interface CopiesTableProps {
  copies: ProjectCopy[];
  showsHosts: boolean;
  onResync: (copy: ProjectCopy) => void;
}

export function CopiesTable({ copies, showsHosts, onResync }: CopiesTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        {showsHosts && <col className="w-36 @max-xl:w-0" />}
        <col className="w-52 @max-xl:w-56 @max-md:w-44 @max-sm:w-36" />
        <col className="w-24 @max-xl:w-0" />
        <col className="w-20" />
      </colgroup>
      <thead className="sticky top-0 z-10 bg-background">
        <tr className="h-9 border-b border-border text-small text-muted-foreground">
          <th className="pl-1.5 font-normal">Project</th>
          {showsHosts && <th className="overflow-hidden pl-1.5 font-normal @max-xl:invisible">Host</th>}
          <th className="pl-1.5 font-normal">Status</th>
          <th className="overflow-hidden pl-1.5 font-normal whitespace-nowrap @max-xl:invisible">Last synced</th>
          <th className="font-normal">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {copies.map((copy) => (
          <CopyRow key={copy.project.id} copy={copy} showsHost={showsHosts} onResync={() => onResync(copy)} />
        ))}
      </tbody>
    </table>
  );
}
