import type { ReactNode } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { FieldMenu } from '@/pages/tasks-dashboard-review/components/FieldMenu';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';

// The project a task is for, picked from a menu (FieldMenu) of No project, which leaves
// it for a session under Sessions, then the projects, each with its folder; projectId is
// the one picked, undefined for none picked, as for several tasks at once, and children
// the button that opens it, drawn as look says.
interface ProjectMenuProps {
  label: string;
  projectId: number | null | undefined;
  look: 'cell' | 'toolbar';
  onChange: (projectId: number | null) => void;
  children: ReactNode;
}

export function ProjectMenu({ label, projectId, look, onChange, children }: ProjectMenuProps) {
  const options = [
    { value: null, label: 'No project', icon: <FolderOff size={15} aria-hidden="true" /> },
    ...SampleTasks.PROJECTS.map((project) => ({ value: project.id, label: project.name, icon: <Folder size={15} aria-hidden="true" /> })),
  ];

  return (
    <FieldMenu<number | null> label={label} value={projectId} look={look} options={options} onChange={onChange}>
      {children}
    </FieldMenu>
  );
}
