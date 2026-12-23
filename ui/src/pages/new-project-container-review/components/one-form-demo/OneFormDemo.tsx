import { useRef, useState } from 'react';
import { Dialog } from '@/components/common/dialog/Dialog';
import { DemoBar } from '@/pages/new-project-container-review/components/DemoBar';
import { DemoWindow } from '@/pages/new-project-container-review/components/demo-window/DemoWindow';
import { DemoProjects } from '@/pages/new-project-container-review/lib/demoProjects';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import { PopupWords } from '@/pages/new-project-container-review/lib/popupWords';
import { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';
import { SampleProjects } from '@/pages/new-project-container-review/lib/sampleProjects';
import { ProjectAndHostForm } from './components/ProjectAndHostForm';

// Option D's demo, one form: Machine's menu ends with New container… rather than Add a
// container…, and picking it sets the container up in New project itself, with New
// container's three steps under Machine (ProjectAndHostForm). Create project then waits
// for the container, pairs with it, and adds the container and the project together,
// opening the project's first session, so nothing opens over New project and there's
// nothing to come back to. Cancel, the ✕, Escape and a click outside close it, adding
// neither.
export function OneFormDemo() {
  const projects = DemoProjects.useDemoProjects();
  const draft = ProjectDraft.useProjectDraft();
  const [creating, setCreating] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const host = projects.host(draft.hostId());

  function openNewProject(hostId?: number) {
    draft.startOver(hostId);
    setCreating(true);
  }

  function handleNewProjectOn(hostId: number) {
    openNewProject(hostId);
  }

  function handleCancel() {
    setCreating(false);
  }

  // A project in a new container comes with the container, named after its address.
  function handleCreate(project: Pick<DemoProject, 'name' | 'path' | 'hostId'>, newHostAddress?: string) {
    if (newHostAddress === undefined) projects.addProject(project);
    else projects.addProject({ ...project, hostId: projects.addHost(newHostAddress).id });
    setCreating(false);
  }

  function handleStartOver() {
    setCreating(false);
    projects.startOver();
  }

  let title = PopupWords.newProjectTitle(host?.name);
  let description = PopupWords.newProjectDescription(host?.name);
  if (draft.newHost()) {
    title = 'New project in a new container';
    description = `Its sessions run in the app's container on a computer you set up here, in ${SampleProjects.CONTAINER_FOLDER}.`;
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Projects, type a name, and pick New container… under Machine. Its steps come filled in: press Create project, and the demo pretends the container answers."
        onStartOver={handleStartOver}
      />
      <DemoWindow projects={projects} onNewProject={() => openNewProject()} onNewProjectOn={handleNewProjectOn} />
      <Dialog open={creating} onOpenChange={setCreating} title={title} description={description} wide focusOnOpen={nameRef}>
        <ProjectAndHostForm draft={draft} hosts={projects.hosts()} nameRef={nameRef} onCancel={handleCancel} onCreate={handleCreate} />
      </Dialog>
    </div>
  );
}
