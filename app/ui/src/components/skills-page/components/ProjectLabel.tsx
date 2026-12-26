import { Box, Folder, Servers } from '@mynaui/icons-react';
import type { Host, Project } from '@/lib/bridge';

// The label at the end of a project skill's row, as the user picked from a design review:
// its project's name, after the icon the sidebar gives where the project is, a folder on
// the local machine, a box in a container (host) or a rack on an SSH host. Screen readers
// hear that it's a project skill too.
//
// Its look: a grey pill with 6px corners, 6px in, the icon at 12px and the name in 11px
// grey, 4px apart, truncated past 40% of the row.
interface ProjectLabelProps {
  project: Project;
  host: Host | undefined;
}

export function ProjectLabel({ project, host }: ProjectLabelProps) {
  let icon = <Folder size={12} aria-hidden="true" className="shrink-0" />;
  if (host?.linux) icon = <Servers size={12} aria-hidden="true" className="shrink-0" />;
  else if (host) icon = <Box size={12} aria-hidden="true" className="shrink-0" />;

  return (
    <span className="flex max-w-[40%] shrink-0 items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-caption text-muted-foreground">
      {icon}
      <span className="truncate">{project.name}</span>
      <span className="sr-only">, project skill</span>
    </span>
  );
}
