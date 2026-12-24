import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { HostRow } from '@/components/sidebar/components/projects-section/components/host-row/HostRow';
import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SidebarTab } from '@/components/sidebar/components/session-list/components/sidebar-tab/SidebarTab';

// The sidebar of a demo's window, drawn with the app's own rows: Projects, with its +
// (onAdd), two projects on this computer, folded, and after them the container
// (container), once the app has connected to it: its own row, which starts a project in it
// (onOpenContainer), or once it has one (project), the project, open, with its session,
// which may be at work (working) or waiting on you (asking). The other rows only look as
// the app's do: pressing them does nothing.
interface DemoSidebarProps {
  container?: string;
  project?: string;
  working?: boolean;
  asking?: boolean;
  onAdd: () => void;
  onOpenContainer: () => void;
}

export function DemoSidebar({ container, project, working = false, asking = false, onAdd, onOpenContainer }: DemoSidebarProps) {
  function handleAdd() {
    onAdd();
  }

  function handleNothing() {}

  return (
    <section aria-label="Projects" className="flex flex-col">
      <SectionHeading label="Projects" open onToggle={handleNothing}>
        <IconButton label="New project" tooltip="New project" onClick={handleAdd}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      <div className="flex flex-col gap-0.5 px-2 pt-0.5">
        <ProjectItem name="website" path="/Users/you/code/website" open={false} onToggle={handleNothing} onNewSession={handleNothing} onRename={handleNothing} onDelete={handleNothing} />
        <ProjectItem name="api" path="/Users/you/code/api" open={false} onToggle={handleNothing} onNewSession={handleNothing} onRename={handleNothing} onDelete={handleNothing} />
        {container && !project && (
          <HostRow
            host={{ id: 1, name: container, address: container }}
            status="connected"
            hasProjects={false}
            onRetry={handleNothing}
            onNewProject={onOpenContainer}
            onRemove={handleNothing}
          />
        )}
        {project && (
          <ProjectItem
            name={project}
            path="/workspace"
            host={container}
            open
            unread={asking ? 1 : 0}
            onToggle={handleNothing}
            onNewSession={handleNothing}
            onRename={handleNothing}
            onDelete={handleNothing}
          >
            <SidebarTab title="Tab 1" selected working={working} asking={asking} onSelect={handleNothing} onRename={handleNothing} onDelete={handleNothing} onMarkUnseen={handleNothing} />
          </ProjectItem>
        )}
      </div>
    </section>
  );
}
