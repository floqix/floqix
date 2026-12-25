import { Box, Folder, Servers } from '@mynaui/icons-react';
import type { DemoProject } from '@/pages/project-skills-review/lib/interfaces/DemoProject';

// The icon for where project is, as the sidebar draws its hosts: a folder on the local
// machine, a box in a container, a rack on an SSH host. 14px, in the text's colour.
interface ProjectIconProps {
  project: DemoProject;
}

export function ProjectIcon({ project }: ProjectIconProps) {
  if (project.where === 'container') return <Box size={14} aria-hidden="true" className="shrink-0" />;
  if (project.where === 'ssh') return <Servers size={14} aria-hidden="true" className="shrink-0" />;
  return <Folder size={14} aria-hidden="true" className="shrink-0" />;
}
