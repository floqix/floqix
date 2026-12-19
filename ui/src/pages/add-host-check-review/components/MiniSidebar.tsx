import type { ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';

// The sidebar of a demo's window, drawn with the app's own parts: the Projects heading
// with its +, two projects on this computer, folded, and after them what the demo adds
// (children), such as a host's row once the host is added, where the app's Projects puts
// a host's projects. Its rows only look as the app's do: pressing them does nothing.
interface MiniSidebarProps {
  children?: ReactNode;
}

export function MiniSidebar({ children }: MiniSidebarProps) {
  function handleNothing() {}

  return (
    <section aria-label="Projects" className="flex flex-col">
      <SectionHeading label="Projects" open onToggle={handleNothing}>
        <IconButton label="New project" tooltip="New project" onClick={handleNothing}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      <div className="flex flex-col gap-0.5 px-2 pt-0.5">
        <ProjectItem
          name="website"
          path="/Users/you/code/website"
          open={false}
          onToggle={handleNothing}
          onNewSession={handleNothing}
          onRename={handleNothing}
          onDelete={handleNothing}
        />
        <ProjectItem
          name="api"
          path="/Users/you/code/api"
          open={false}
          onToggle={handleNothing}
          onNewSession={handleNothing}
          onRename={handleNothing}
          onDelete={handleNothing}
        />
        {children}
      </div>
    </section>
  );
}
