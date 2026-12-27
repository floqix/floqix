import type { ReactNode } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { FieldMenuLooks } from '@/components/tasks-page/lib/field-menu-look/fieldMenuLooks';
import type { Project, Task } from '@/lib/bridge';

// The project a task is for, picked from a menu (FieldMenu) of No project, which leaves
// it for a session under Sessions, then the projects (projects), each with its folder, in
// the sidebar's order: task is the one whose project is picked, left out for none, as for
// several tasks at once, and children the button that opens it. The project you pick goes
// to onChange by its ID, left out for No project.
interface ProjectMenuProps {
  label: string;
  projects: Project[];
  task?: Task;
  onChange: (projectId?: number) => void;
  children: ReactNode;
}

// What each row of the menu is picked by: none for No project, and the ID of each project.
const NO_PROJECT = 'none';

export function ProjectMenu({ label, projects, task, onChange, children }: ProjectMenuProps) {
  const options = [
    { value: NO_PROJECT, label: 'No project', icon: <FolderOff size={15} aria-hidden="true" className="shrink-0" /> },
    ...projects.map((project) => ({ value: String(project.id), label: project.name, icon: <Folder size={15} aria-hidden="true" className="shrink-0" /> })),
  ];
  const picked = task && (task.projectId === undefined ? NO_PROJECT : String(task.projectId));

  // A row's value is the project's ID, as text, or none.
  function handleChange(value: string) {
    onChange(value === NO_PROJECT ? undefined : Number(value));
  }

  return (
    <FieldMenu label={label} value={picked} look={FieldMenuLooks.CELL} options={options} onChange={handleChange}>
      {children}
    </FieldMenu>
  );
}
