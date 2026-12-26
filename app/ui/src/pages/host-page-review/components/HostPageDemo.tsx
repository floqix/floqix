import { useState, type ComponentType } from 'react';
import type { Condition } from '../lib/demoHealth';
import { DemoHostRun } from '../lib/demoHostRun';
import { DemoHosts } from '../lib/demoHosts';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import type { HostPageProps } from '../lib/interfaces/HostPageProps';
import { DemoFrame } from './DemoFrame';
import { DemoHostsTable } from './DemoHostsTable';

// The demo of a page that opens in the Hosts page's place, in options A to C (Page): the table,
// and the page of the host whose row you click. It starts with build-box open, so that the
// options can be compared at a glance. The table is only hidden meanwhile, so going back finds
// it as you left it, with the focus on the name of the host you were on.
interface HostPageDemoProps {
  Page: ComponentType<HostPageProps>;
}

export function HostPageDemo({ Page }: HostPageDemoProps) {
  const run = DemoHostRun.useDemoHostRun();
  const [openKey, setOpenKey] = useState<string | null>(DemoHosts.TROUBLED);
  const [returnedKey, setReturnedKey] = useState<string | null>(null);
  // Whether you've opened a page yourself yet, which then takes the focus.
  const [opened, setOpened] = useState(false);
  const [note, setNote] = useState('');
  const open = run.hosts().find((host) => host.key === openKey);

  // Opening a host has it check itself at once.
  function handleOpen(host: DemoHost) {
    setOpened(true);
    setReturnedKey(null);
    setOpenKey(host.key);
    setNote('');
    run.checkAgain();
  }

  function handleBack() {
    setReturnedKey(openKey);
    setOpenKey(null);
    setNote('');
  }

  // What you pick is on build-box, so its page takes the place of another host's.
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
    setNote(`Removes ${name}, and goes back to the table.`);
  }

  return (
    <DemoFrame hint="build-box is open. Hosts, at the top left, goes back to the table, where a click on any row opens it." run={run} note={note} onPick={handlePick}>
      <div hidden={open !== undefined} className="h-full">
        <DemoHostsTable
          run={run}
          openKey={null}
          returnedKey={returnedKey}
          onOpen={handleOpen}
          onAdd={handleAdd}
          onReconnect={handleReconnect}
          onUpdate={handleUpdate}
          onNewProject={handleNewProject}
          onRemove={handleRemove}
        />
      </div>
      {open && (
        <Page
          key={open.key}
          host={open}
          health={run.healthOf(open)}
          checked={run.checked()}
          checking={run.isChecking()}
          takesFocus={opened}
          onCheckAgain={run.checkAgain}
          onReconnect={() => handleReconnect(open)}
          onUpdate={() => handleUpdate(open)}
          onOpenSession={handleOpenSession}
          onNewProject={() => handleNewProject(open)}
          onRemove={() => handleRemove(open)}
          onBack={handleBack}
        />
      )}
    </DemoFrame>
  );
}
