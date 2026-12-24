import type { ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { DemoTab } from '@/pages/session-limit-review/components/DemoTab';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { DemoProjectRow } from './components/DemoProjectRow';

// The sidebar of a demo's window, drawn as the app's: Projects, with website (project) open
// over its sessions, and another project, folded. website's ⋯ is the option's own (menu),
// and a session that waits its turn has the mark picked (mark). A click on a session opens
// its chat, unless a page is open in its place (pageOpen), when no session is selected,
// and reports it (onOpenChat). An option may have a row of its own at the sidebar's foot
// (foot). The other rows only look as the app's do: pressing them does nothing.
interface DemoSidebarProps {
  project: DemoProject;
  mark: MarkKind;
  menu: ReactNode;
  pageOpen?: boolean;
  foot?: ReactNode;
  onOpenChat?: () => void;
}

export function DemoSidebar({ project, mark, menu, pageOpen = false, foot, onOpenChat }: DemoSidebarProps) {
  const { limit, sessions, selectedId } = project.state();
  const needYou = sessions.filter((session) => session.unread || session.doing === 'asking').length;

  function handleSelect(id: number) {
    project.select(id);
    onOpenChat?.();
  }

  function handleNothing() {}

  return (
    <section aria-label="Projects" className="flex h-full flex-col">
      <SectionHeading label="Projects" open unread={needYou} onToggle={handleNothing}>
        <IconButton label="New project" tooltip="New project" onClick={handleNothing}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      <div className="flex min-h-0 flex-1 flex-col gap-0.5 px-2 pt-0.5">
        <DemoProjectRow name={DemoProject.NAME} path={DemoProject.FOLDER} unread={needYou} menu={menu}>
          {sessions.map((session) => (
            <DemoTab
              key={session.id}
              title={session.title}
              doing={session.doing}
              unread={session.unread}
              selected={!pageOpen && session.id === selectedId}
              lastMessageAt={session.turns.at(-1)?.at}
              limit={limit}
              place={project.placeOf(session.id)}
              mark={mark}
              onSelect={() => handleSelect(session.id)}
            />
          ))}
        </DemoProjectRow>
        <ProjectItem name="api" path="/Users/you/code/api" open={false} onToggle={handleNothing} onNewSession={handleNothing} onRename={handleNothing} onDelete={handleNothing} />
      </div>
      {foot}
    </section>
  );
}
