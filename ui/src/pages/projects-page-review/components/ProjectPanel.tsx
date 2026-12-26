import { useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { ProjectSettingsDialog } from '@/components/project-settings-dialog/ProjectSettingsDialog';
import type { Project } from '@/lib/bridge';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import { ProjectListings } from '../lib/projectListings';
import { SessionLine } from './SessionLine';
import { TaskLine } from './TaskLine';

// The panel beside option A's table, for the project whose name you clicked (listing), in the
// app's own SidePanel, as the Hosts page has one: its sessions, those that need you first, which
// a click opens, its open tasks, and where it runs. Where there's no room for both, it covers the
// table (covering).
interface ProjectPanelProps {
  demo: DemoSessions;
  listing: ProjectListing;
  covering: boolean;
  onClose: () => void;
}

export function ProjectPanel({ demo, listing, covering, onClose }: ProjectPanelProps) {
  const { project, host, sessions, openTasks } = listing;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const limit = project.maxConcurrentSessions;

  function handleNewSession() {
    demo.addTab(project.id);
  }

  function handleOpenSettings() {
    setSettingsOpen(true);
  }

  function handleSaveSettings(settings: Pick<Project, 'name' | 'maxConcurrentSessions'>) {
    demo.saveProject(project.id, settings);
  }

  return (
    <SidePanel
      title={project.name}
      subtitle={project.path}
      storageKey="projects-page-review-panel-width"
      covering={covering}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={handleNewSession} className={PageButtons.SECONDARY_SM}>
            New session
          </button>
          <button type="button" onClick={handleOpenSettings} className={PageButtons.QUIET_SM}>
            Project settings
          </button>
        </>
      }
    >
      <SidePanelSection title="Sessions">
        {host?.offline && <p className="text-small text-muted-foreground">The app can't reach {host.name}. These are as the app last had them.</p>}
        {sessions.length === 0 ? (
          <p className="text-control text-muted-foreground">None yet.</p>
        ) : (
          <div className="-mx-1.5 flex flex-col">
            {ProjectListings.byNeed(sessions).map((session) => (
              <SessionLine key={session.id} demo={demo} session={session} />
            ))}
          </div>
        )}
      </SidePanelSection>
      <SidePanelSection title="Open tasks">
        {openTasks.length === 0 ? (
          <p className="text-control text-muted-foreground">None.</p>
        ) : (
          <div className="-mx-1.5 flex flex-col">
            {openTasks.map((task) => (
              <TaskLine key={task.id} demo={demo} task={task} />
            ))}
          </div>
        )}
      </SidePanelSection>
      <SidePanelSection title="Runs on">
        <p className="text-control text-foreground">
          {host?.name ?? 'Local machine'}
          {limit !== undefined && `, max ${ConcurrencyLimitWords.sessions(limit)}`}
        </p>
      </SidePanelSection>
      <ProjectSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} project={project} host={host?.name} onSave={handleSaveSettings} />
    </SidePanel>
  );
}
