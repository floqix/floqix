import { useEffect, useRef, useState } from 'react';
import { Dialog } from '@/components/common/dialog/Dialog';
import { AddHostPanel } from '@/pages/new-project-container-review/components/AddHostPanel';
import { DemoBar } from '@/pages/new-project-container-review/components/DemoBar';
import { DemoWindow } from '@/pages/new-project-container-review/components/demo-window/DemoWindow';
import { ProjectForm } from '@/pages/new-project-container-review/components/ProjectForm';
import { DemoProjects } from '@/pages/new-project-container-review/lib/demoProjects';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import { PopupWords } from '@/pages/new-project-container-review/lib/popupWords';
import { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';

// What the popup shows: New project's fields, or Add a container's in their place.
type View = 'project' | 'container';

// Option B's demo, one popup: Add a container… turns New project itself into Add a
// container, its title with a back arrow before it, as a popup over another has in the
// app (see Dialog), and what Add a container asks in place of the fields, fading in. Once
// it has reached the container, it turns back into New project as it was, with the new
// container picked, its Machine lit up and the title saying the container, and the cursor
// in the name, ready for Create project. The back arrow, Escape, a click outside and Back
// go back to New project as it was; the ✕ closes the popup. Should it then close without a
// project, the container's row in the sidebar lights up, with focus on it.
export function OnePopupDemo() {
  const projects = DemoProjects.useDemoProjects();
  const draft = ProjectDraft.useProjectDraft();
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState<View>('project');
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

  // As the view changes, the keyboard goes to its first field: Add a container's address,
  // or back in New project, the name.
  useEffect(() => {
    if (!creating) return;
    if (view === 'container') addressRef.current?.focus();
    else nameRef.current?.focus();
  }, [view]);

  function openNewProject(hostId?: number) {
    draft.startOver(hostId);
    setView('project');
    setAddedHostId(undefined);
    setMachineGlowing(false);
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

  // Escape and a click outside close New project, but take Add a container back to it, as
  // the back arrow does.
  function handleOpenChange(open: boolean) {
    if (open) setCreating(true);
    else if (view === 'container') setView('project');
    else close();
  }

  function handleCreate(project: Pick<DemoProject, 'name' | 'path' | 'hostId'>) {
    projects.addProject(project);
    setAddedHostId(undefined);
    setCreating(false);
  }

  function handleAddHost() {
    setView('container');
  }

  function handleBack() {
    setView('project');
  }

  function handleHostAdded(name: string) {
    const added = projects.addHost(name);
    draft.pickMachine(added.id);
    setAddedHostId(added.id);
    setMachineGlowing(true);
    setView('project');
  }

  function handleStartOver() {
    setCreating(false);
    setRowGlowId(undefined);
    projects.startOver();
  }

  let title = PopupWords.newProjectTitle(host?.name);
  let description = PopupWords.newProjectDescription(host?.name);
  if (view === 'container') {
    title = PopupWords.ADD_CONTAINER_TITLE;
    description = PopupWords.ADD_CONTAINER_DESCRIPTION;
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
        onOpenChange={handleOpenChange}
        title={title}
        description={description}
        wide
        back={view === 'container'}
        onCloseBoth={close}
        focusOnOpen={nameRef}
        focusOnClose={addedHostId === undefined ? undefined : hostRowRef}
      >
        {view === 'project' ? (
          <div key="project" className="flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
            <ProjectForm
              draft={draft}
              hosts={projects.hosts()}
              machine
              machineGlowing={machineGlowing}
              nameRef={nameRef}
              folderRef={folderRef}
              onMachineGlowEnd={() => setMachineGlowing(false)}
              onAddHost={handleAddHost}
              onCancel={close}
              onCreate={handleCreate}
            />
          </div>
        ) : (
          <div key="container" className="flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
            <AddHostPanel addressRef={addressRef} leave="Back" onLeave={handleBack} onAdd={handleHostAdded} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
