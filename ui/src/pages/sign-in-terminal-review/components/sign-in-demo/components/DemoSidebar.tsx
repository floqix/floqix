import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SidebarTab } from '@/components/sidebar/components/session-list/components/sidebar-tab/SidebarTab';

// The sidebar of a demo's window, drawn with the app's own rows: a session, and a project on
// the local machine, and with inContainer one in the container too, whose session is the
// chat that's open, with the red alert while Claude is signed out there (signedOut), or
// Claude at work (working). It only looks as the app's does: nothing in it can be pressed.
interface DemoSidebarProps {
  inContainer: boolean;
  signedOut: boolean;
  working: boolean;
}

export function DemoSidebar({ inContainer, signedOut, working }: DemoSidebarProps) {
  function handleNothing() {}

  const project = { onToggle: handleNothing, onNewSession: handleNothing, onRename: handleNothing, onSaveSettings: handleNothing, onDelete: handleNothing };
  const session = { onSelect: handleNothing, onRename: handleNothing, onDelete: handleNothing, onMarkUnread: handleNothing };
  return (
    <div className="flex flex-col">
      <SectionHeading label="Sessions" open onToggle={handleNothing} />
      <div className="px-2 pt-0.5">
        <SidebarTab title="Session 1" selected={!inContainer} {...session} />
      </div>
      <SectionHeading label="Projects" open onToggle={handleNothing} />
      <div className="flex flex-col gap-0.5 px-2 pt-0.5">
        <ProjectItem name="Notes" path="/Users/you/code/notes" open={false} {...project} />
        {inContainer && (
          <ProjectItem name="Site" path="/workspace" host="localhost" open {...project}>
            <SidebarTab title="How does the site build?" selected failed={signedOut} working={working} {...session} />
          </ProjectItem>
        )}
      </div>
    </div>
  );
}
