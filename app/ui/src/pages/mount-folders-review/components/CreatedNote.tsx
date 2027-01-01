import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { DemoProject } from '../lib/interfaces/DemoProject';
import { DemoNote } from './DemoNote';

// That a demo created project on its container, where Claude works, and where that is on the
// container's machine, when the folder is in one that's mounted.
interface CreatedNoteProps {
  container: DemoContainer;
  project: DemoProject;
}

export function CreatedNote({ container, project }: CreatedNoteProps) {
  const source = container.mounted().sourceOf(project.folder);

  return (
    <DemoNote>
      <span className="font-medium text-foreground">{project.name}</span> is a project on {container.machine.address}. Its sessions start in {project.folder}
      {source ? `, which is ${source} on ${container.machine.name}, so Claude works on the files you have there.` : ', in the container.'}
    </DemoNote>
  );
}
