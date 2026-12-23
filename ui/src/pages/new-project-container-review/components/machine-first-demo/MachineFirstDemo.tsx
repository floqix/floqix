import { useEffect, useRef, useState } from 'react';
import { Dialog, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddHostPanel } from '@/pages/new-project-container-review/components/AddHostPanel';
import { DemoBar } from '@/pages/new-project-container-review/components/DemoBar';
import { DemoWindow } from '@/pages/new-project-container-review/components/demo-window/DemoWindow';
import { ProjectForm } from '@/pages/new-project-container-review/components/ProjectForm';
import { DemoProjects } from '@/pages/new-project-container-review/lib/demoProjects';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import { PopupWords } from '@/pages/new-project-container-review/lib/popupWords';
import { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';
import { MachineList } from './components/MachineList';

// Where New project is: picking where its sessions run, setting up a new container, or
// giving its name and, on this computer, its folder.
type Step = 'machine' | 'container' | 'project';

// Option C's demo, where it runs first: New project opens on where its sessions run, This
// computer, each container and Set up a new container (MachineList), and a click on one
// goes on to the next step in the same popup, with a back arrow before its title, as a
// popup over another has in the app (see Dialog). This computer or a container goes on to
// the name, and on this computer the folder, titled for the container; Set up a new
// container goes on to what Add a container asks, and once it has reached the container,
// on to the name in it, as if it had been picked. The back arrow, Escape and a click
// outside go back to the first step, keeping the name; Cancel and the ✕ close the popup. A
// container's row in the sidebar opens it on its second step, in the container.
export function MachineFirstDemo() {
  const projects = DemoProjects.useDemoProjects();
  const draft = ProjectDraft.useProjectDraft();
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState<Step>('machine');
  // The container Add a container added while New project was open, if any.
  const [addedHostId, setAddedHostId] = useState<number | undefined>(undefined);
  // The container whose row lights up in the sidebar, as New project closes without a
  // project.
  const [rowGlowId, setRowGlowId] = useState<number | undefined>(undefined);
  const firstRowRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const hostRowRef = useRef<HTMLButtonElement>(null);
  const host = projects.host(draft.hostId());

  // As the step changes, the keyboard goes to its first field or row: This computer, Add
  // a container's address, or the name.
  useEffect(() => {
    if (!creating) return;
    if (step === 'machine') firstRowRef.current?.focus();
    else if (step === 'container') addressRef.current?.focus();
    else nameRef.current?.focus();
  }, [step]);

  function openNewProject(hostId?: number) {
    draft.startOver(hostId);
    setStep(hostId === undefined ? 'machine' : 'project');
    setAddedHostId(undefined);
    setRowGlowId(undefined);
    setCreating(true);
  }

  function handleNewProjectOn(hostId: number) {
    openNewProject(hostId);
  }

  // Closing, as the ✕ or Cancel ask, shows where a container it added went.
  function close() {
    setCreating(false);
    setRowGlowId(addedHostId);
  }

  // Escape and a click outside close the popup on its first step, and otherwise go back
  // to it, as the back arrow does.
  function handleOpenChange(open: boolean) {
    if (open) setCreating(true);
    else if (step === 'machine') close();
    else setStep('machine');
  }

  function handlePick(hostId: number | undefined) {
    if (hostId !== draft.hostId()) draft.pickMachine(hostId);
    setStep('project');
  }

  function handleSetUpContainer() {
    setStep('container');
  }

  function handleBack() {
    setStep('machine');
  }

  function handleHostAdded(name: string) {
    const added = projects.addHost(name);
    draft.pickMachine(added.id);
    setAddedHostId(added.id);
    setStep('project');
  }

  function handleCreate(project: Pick<DemoProject, 'name' | 'path' | 'hostId'>) {
    projects.addProject(project);
    setAddedHostId(undefined);
    setCreating(false);
  }

  function handleStartOver() {
    setCreating(false);
    setRowGlowId(undefined);
    projects.startOver();
  }

  let title = PopupWords.newProjectTitle(host?.name);
  let description = PopupWords.newProjectDescription(host?.name);
  if (step === 'machine') {
    title = 'New project';
    description = "Its sessions run on this computer, or in the app's container, on this computer or another.";
  } else if (step === 'container') {
    title = PopupWords.ADD_CONTAINER_TITLE;
    description = PopupWords.ADD_CONTAINER_DESCRIPTION;
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Projects, then Set up a new container. Add a container comes filled in: press Add container, and the demo pretends the container answers."
        onStartOver={handleStartOver}
      />
      <DemoWindow
        projects={projects}
        glowHostId={rowGlowId}
        glowRowRef={hostRowRef}
        onGlowEnd={() => setRowGlowId(undefined)}
        onNewProject={() => openNewProject()}
        onNewProjectOn={handleNewProjectOn}
      />
      <Dialog
        open={creating}
        onOpenChange={handleOpenChange}
        title={title}
        description={description}
        wide
        back={step !== 'machine'}
        onCloseBoth={close}
        focusOnOpen={step === 'machine' ? firstRowRef : nameRef}
        focusOnClose={addedHostId === undefined ? undefined : hostRowRef}
      >
        {step === 'machine' && (
          <div key="machine" className="flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
            <MachineList hosts={projects.hosts()} firstRef={firstRowRef} onPick={handlePick} onAddHost={handleSetUpContainer} />
            <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
              <button type="button" onClick={close} className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </div>
          </div>
        )}
        {step === 'container' && (
          <div key="container" className="flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
            <AddHostPanel addressRef={addressRef} leave="Back" onLeave={handleBack} onAdd={handleHostAdded} />
          </div>
        )}
        {step === 'project' && (
          <div key="project" className="flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
            <ProjectForm
              draft={draft}
              hosts={projects.hosts()}
              machine={false}
              nameRef={nameRef}
              folderRef={folderRef}
              onCancel={close}
              onCreate={handleCreate}
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
