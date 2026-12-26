import type { ReactNode } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import type { Project } from '@/lib/bridge';

// The project a task is for, picked from a menu (FieldMenu) of No project, which leaves
// it for a session under Sessions, then the projects (projects), each with its folder, in
// the sidebar's order: projectId is the one picked, or undefined for none, as for several
// tasks at once, and children the button that opens it.
interface ProjectMenuProps {
  label: string;
  projects: Project[];
  projectId: number | null | undefined;
  onChange: (projectId: number | null) => void;
  children: ReactNode;
}

export function ProjectMenu({ label, projects, projectId, onChange, children }: ProjectMenuProps) {
  const options = [
    { value: null, label: 'No project', icon: <FolderOff size={15} aria-hidden="true" className="shrink-0" /> },
    ...projects.map((project) => ({ value: project.id, label: project.name, icon: <Folder size={15} aria-hidden="true" className="shrink-0" /> })),
  ];

  return (
    <FieldMenu<number | null> label={label} value={projectId} look="cell" options={options} onChange={onChange}>
      {children}
    </FieldMenu>
  );
}
