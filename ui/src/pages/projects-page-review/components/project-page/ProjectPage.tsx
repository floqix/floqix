import { ChevronLeft } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { DemoSessions } from '../../lib/demoSessions';
import type { ProjectListing } from '../../lib/interfaces/ProjectListing';
import { ProjectListings } from '../../lib/projectListings';
import { HostBadge } from '../HostBadge';
import { SessionLine } from '../SessionLine';
import { TaskLine } from '../TaskLine';
import { ProjectSettingsTab } from './components/ProjectSettingsTab';

// Option B's page of one project (listing), laid out as a task's page is: Projects at its top
// left, which goes back (onBack), with New session across from it, then the project's name and
// folder, over tabs with its sessions, those that need you first, its open tasks, and its
// settings, which take no dialog here.
interface ProjectPageProps {
  demo: DemoSessions;
  listing: ProjectListing;
  onBack: () => void;
}

export function ProjectPage({ demo, listing, onBack }: ProjectPageProps) {
  const { project, host, sessions, openTasks } = listing;

  function handleBack() {
    onBack();
  }

  function handleNewSession() {
    demo.addTab(project.id);
  }

  function handleNewTask() {
    demo.say(`Opens New task, with ${project.name} picked.`);
  }

  return (
    <section aria-label={project.name} className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Projects
        </button>
        <button type="button" onClick={handleNewSession} className={PageButtons.PRIMARY_SM}>
          New session
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column flex flex-col gap-5 pt-6 pb-8">
          <div className="flex flex-col gap-1">
            <p className="text-small font-medium text-muted-foreground">Project</p>
            <div className="flex min-w-0 items-center gap-2">
              <h4 title={project.name} className="truncate text-heading text-foreground">
                {project.name}
              </h4>
              {host && <HostBadge name={host.name} />}
            </div>
            <p className="text-control break-words text-muted-foreground">{project.path}</p>
          </div>
          <Tabs.Root defaultValue="sessions" className="flex flex-col gap-3">
            <Tabs.List aria-label={project.name} className={`${TabStyles.LIST} max-w-90 grid-cols-3`}>
              <Tabs.Trigger value="sessions" className={TabStyles.TAB}>
                Sessions <Count of={sessions.length} />
              </Tabs.Trigger>
              <Tabs.Trigger value="tasks" className={TabStyles.TAB}>
                Tasks <Count of={openTasks.length} />
              </Tabs.Trigger>
              <Tabs.Trigger value="settings" className={TabStyles.TAB}>
                Settings
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="sessions" className="-mx-1.5 flex flex-col outline-none">
              {host?.offline && <p className="px-1.5 pb-1 text-small text-muted-foreground">The app can't reach {host.name}. These are as the app last had them.</p>}
              {ProjectListings.byNeed(sessions).map((session) => (
                <SessionLine key={session.id} demo={demo} session={session} />
              ))}
              {sessions.length === 0 && <p className="px-1.5 py-1.5 text-control text-muted-foreground">None yet.</p>}
            </Tabs.Content>
            <Tabs.Content value="tasks" className="-mx-1.5 flex flex-col items-start outline-none">
              {openTasks.map((task) => (
                <TaskLine key={task.id} demo={demo} task={task} />
              ))}
              {openTasks.length === 0 && <p className="px-1.5 py-1.5 text-control text-muted-foreground">None open.</p>}
              <button type="button" onClick={handleNewTask} className={PageButtons.QUIET_SM}>
                New task
              </button>
            </Tabs.Content>
            <Tabs.Content value="settings" className="outline-none">
              <ProjectSettingsTab demo={demo} project={project} />
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </section>
  );
}

// How many there are under a tab (of), after its name, in light grey.
interface CountProps {
  of: number;
}

function Count({ of }: CountProps) {
  return <span className="font-normal text-passive tabular-nums">{of}</span>;
}
