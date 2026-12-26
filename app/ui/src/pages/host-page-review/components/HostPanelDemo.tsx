import { useRef, useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { Condition } from '../lib/demoHealth';
import { DemoHostRun } from '../lib/demoHostRun';
import { DemoHosts } from '../lib/demoHosts';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { CheckedLine } from './CheckedLine';
import { CheckLine } from './CheckLine';
import { DemoFrame } from './DemoFrame';
import { DemoHostsTable } from './DemoHostsTable';
import { HealthStatus } from './HealthStatus';
import { OutdatedNote } from './OutdatedNote';
import { ProjectList } from './ProjectList';
import { SessionList } from './SessionList';

// Option D's demo: the Hosts page as it is now, with the panel that opens beside its table (see
// HostPanel), which has every health check in place of the status alone. A click anywhere on a
// row opens it, and a second click closes it. It starts open on build-box. Where the frame
// hasn't room for both, the panel covers the table, as it does in the app.
export function HostPanelDemo() {
  const run = DemoHostRun.useDemoHostRun();
  const pageRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(pageRef);
  const [openKey, setOpenKey] = useState<string | null>(DemoHosts.TROUBLED);
  const [closedKey, setClosedKey] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const open = run.hosts().find((host) => host.key === openKey);

  function handleToggle(host: DemoHost) {
    setNote('');
    setClosedKey(null);
    setOpenKey(host.key === openKey ? null : host.key);
    if (host.key !== openKey) run.checkAgain();
  }

  // The name of the host it was on takes the focus.
  function handleClose() {
    setClosedKey(openKey);
    setOpenKey(null);
  }

  function handlePick(condition: Condition) {
    setNote('');
    if (openKey) setOpenKey(DemoHosts.TROUBLED);
    run.pick(condition);
  }

  function handleAdd() {
    setNote("Add opens New project's Add a container or host, as it does now.");
  }

  function handleReconnect({ name }: DemoHost) {
    setNote(`Reconnect opens the steps that added ${name}, as it does now. Here, the demo goes through them for you.`);
    run.putRight();
  }

  function handleUpdate({ key, name }: DemoHost) {
    setNote(`Update opens its dialog, as it does now.${key === DemoHosts.TROUBLED ? ` Here, the demo updates ${name} for you.` : ''}`);
    if (key === DemoHosts.TROUBLED) run.putRight();
  }

  function handleOpenSession(title: string) {
    setNote(`Opens the session "${title}".`);
  }

  function handleNewProject({ name }: DemoHost) {
    setNote(`Opens New project, for a project on ${name}.`);
  }

  function handleRemove({ name }: DemoHost) {
    setNote(`Removes ${name}.`);
  }

  return (
    <DemoFrame
      hint={
        tooNarrow
          ? "build-box is open. There's no room here for the table beside it, so the panel covers it until you close it. A click on any row opens it."
          : 'build-box is open. A click on any row opens it, and a second click closes it.'
      }
      run={run}
      note={note}
      onPick={handlePick}
    >
      <div ref={pageRef} className="relative flex h-full min-h-0">
        <div inert={tooNarrow && open !== undefined} className="min-w-0 flex-1">
          <DemoHostsTable
            run={run}
            openKey={openKey}
            returnedKey={closedKey}
            onOpen={handleToggle}
            onAdd={handleAdd}
            onReconnect={handleReconnect}
            onUpdate={handleUpdate}
            onNewProject={handleNewProject}
            onRemove={handleRemove}
          />
        </div>
        {open && (
          <HealthPanel
            key={open.key}
            host={open}
            run={run}
            covering={tooNarrow}
            onReconnect={() => handleReconnect(open)}
            onUpdate={() => handleUpdate(open)}
            onOpenSession={handleOpenSession}
            onNewProject={() => handleNewProject(open)}
            onClose={handleClose}
          />
        )}
      </div>
    </DemoFrame>
  );
}

// The panel, for the host that's open (host): its health, its sessions and its projects.
interface HealthPanelProps {
  host: DemoHost;
  run: DemoHostRun;
  covering: boolean;
  onReconnect: () => void;
  onUpdate: () => void;
  onOpenSession: (title: string) => void;
  onNewProject: () => void;
  onClose: () => void;
}

function HealthPanel({ host, run, covering, onReconnect, onUpdate, onOpenSession, onNewProject, onClose }: HealthPanelProps) {
  const health = run.healthOf(host);

  function handleNewProject() {
    onNewProject();
  }

  return (
    <SidePanel
      title={host.name}
      subtitle={host.where}
      storageKey="host-page-review-panel-width"
      covering={covering}
      onClose={onClose}
      actions={
        <button type="button" onClick={handleNewProject} className={PageButtons.SECONDARY_SM}>
          New project
        </button>
      }
    >
      <SidePanelSection title="Health">
        <div className="flex flex-col gap-2">
          <HealthStatus name={host.name} status={health.status()} />
          {health.isOutdated() && host.version && host.update && (
            <p className="text-small-relaxed text-muted-foreground">
              <OutdatedNote version={host.version} update={host.update} onUpdate={onUpdate} />
            </p>
          )}
          <ul className="flex flex-col gap-1.5">
            {health.checks().map((check) => (
              <li key={check.name}>
                <CheckLine check={check} onReconnect={onReconnect} />
              </li>
            ))}
          </ul>
          <CheckedLine checked={run.checked()} checking={run.isChecking()} onCheckAgain={run.checkAgain} />
        </div>
      </SidePanelSection>
      <SidePanelSection title="Sessions">
        <div className="-mx-2">
          <SessionList host={host} onOpen={onOpenSession} />
        </div>
      </SidePanelSection>
      <SidePanelSection title="Projects">
        <div className="-mx-2">
          <ProjectList host={host} />
        </div>
      </SidePanelSection>
    </SidePanel>
  );
}
