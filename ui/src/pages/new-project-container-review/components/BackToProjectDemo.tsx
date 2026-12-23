import { useRef, useState } from 'react';
import { Dialog } from '@/components/common/dialog/Dialog';
import { AddHostPanel } from '@/pages/new-project-container-review/components/AddHostPanel';
import { DemoBar } from '@/pages/new-project-container-review/components/DemoBar';
import { DemoWindow } from '@/pages/new-project-container-review/components/demo-window/DemoWindow';
import { ProjectForm } from '@/pages/new-project-container-review/components/ProjectForm';
import { DemoProjects } from '@/pages/new-project-container-review/lib/demoProjects';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import { PopupWords } from '@/pages/new-project-container-review/lib/popupWords';
import { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';

// Option A's demo, back to New project: Add a container… opens Add a container over New
// project, as now, but with a back arrow before its title, as a popup over another has in
// the app (see Dialog), and once it has reached the container, it closes and leaves New
// project open as it was, with the new container picked, its Machine lit up and the title
// saying the container, and the cursor in the name, ready for Create project. The back
// arrow, Escape and Cancel go back to New project as it was; the ✕ closes both. Should New
// project then close without a project, the container's row in the sidebar lights up,
// with focus on it, as both popups closing does now.
export function BackToProjectDemo() {
  const projects = DemoProjects.useDemoProjects();
  const draft = ProjectDraft.useProjectDraft();
  const [creating, setCreating] = useState(false);
  const [addingHost, setAddingHost] = useState(false);
  // The container Add a container added while New project was open, if any.
  const [addedHostId, setAddedHostId] = useState<number | undefined>(undefined);
  const [machineGlowing, setMachineGlowing] = useState(false);
  // The container whose row lights up in the sidebar, as New project closes without a
  // project.
  const [rowGlowId, setRowGlowId] = useState<number | undefined>(undefined);
  const nameRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const hostRowRef = useRef<HTMLButtonElement>(null);
  const host = projects.host(draft.hostId());

  function openNewProject(hostId?: number) {
    draft.startOver(hostId);
    setAddedHostId(undefined);
    setMachineGlowing(false);
    setRowGlowId(undefined);
    setCreating(true);
  }

  function handleNewProjectOn(hostId: number) {
    openNewProject(hostId);
  }

  // New project closing without a project shows where the container it added went.
  function handleCreatingChange(open: boolean) {
    setCreating(open);
    if (!open) setRowGlowId(addedHostId);
  }

  function handleCancel() {
    handleCreatingChange(false);
  }

  function handleCreate(project: Pick<DemoProject, 'name' | 'path' | 'hostId'>) {
    projects.addProject(project);
    setAddedHostId(undefined);
    setCreating(false);
  }

  function handleAddHost() {
    setAddingHost(true);
  }

  function handleLeaveAddHost() {
    setAddingHost(false);
  }

  function handleHostAdded(name: string) {
    const added = projects.addHost(name);
    draft.pickMachine(added.id);
    setAddedHostId(added.id);
    setMachineGlowing(true);
    setAddingHost(false);
  }

  // The ✕ of Add a container closes New project too.
  function handleCloseBoth() {
    setAddingHost(false);
    handleCreatingChange(false);
  }

  function handleStartOver() {
    setAddingHost(false);
    setCreating(false);
    setRowGlowId(undefined);
    projects.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Projects, type a name, and pick Add a container… under Machine. Add a container comes filled in: press Add container, and the demo pretends the container answers."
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
        onOpenChange={handleCreatingChange}
        title={PopupWords.newProjectTitle(host?.name)}
        description={PopupWords.newProjectDescription(host?.name)}
        wide
        focusOnOpen={nameRef}
        focusOnClose={addedHostId === undefined ? undefined : hostRowRef}
      >
        <ProjectForm
          draft={draft}
          hosts={projects.hosts()}
          machine
          machineGlowing={machineGlowing}
          nameRef={nameRef}
          folderRef={folderRef}
          onMachineGlowEnd={() => setMachineGlowing(false)}
          onAddHost={handleAddHost}
          onCancel={handleCancel}
          onCreate={handleCreate}
        />
      </Dialog>
      <Dialog
        open={addingHost}
        onOpenChange={setAddingHost}
        title={PopupWords.ADD_CONTAINER_TITLE}
        description={PopupWords.ADD_CONTAINER_DESCRIPTION}
        wide
        back
        onCloseBoth={handleCloseBoth}
        focusOnOpen={addressRef}
        focusOnClose={nameRef}
      >
        <AddHostPanel addressRef={addressRef} leave="Cancel" onLeave={handleLeaveAddHost} onAdd={handleHostAdded} />
      </Dialog>
    </div>
  );
}
