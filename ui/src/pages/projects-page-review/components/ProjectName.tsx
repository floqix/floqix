import { RenameField } from '@/components/common/RenameField';
import type { Project } from '@/lib/bridge';
import type { DemoSessions } from '../lib/demoSessions';

// A project's name in a list (project), a button that does what the option has a click on it do
// (onOpen; expanded says whether what it opens is open, where that shows beside the list). While
// you rename it from its ⋮ (renaming), it's a field, as in the sidebar, until you've done so or
// not (onRenamed). A name too long for its row is truncated.
interface ProjectNameProps {
  demo: DemoSessions;
  project: Project;
  renaming: boolean;
  expanded?: boolean;
  onOpen: () => void;
  onRenamed: () => void;
}

export function ProjectName({ demo, project, renaming, expanded, onOpen, onRenamed }: ProjectNameProps) {
  function handleClick() {
    onOpen();
  }

  function handleRename(name: string) {
    demo.saveProject(project.id, { name });
    onRenamed();
  }

  if (renaming) {
    return (
      <span className="flex h-5 w-full min-w-0 items-center">
        <RenameField currentName={project.name} onRename={handleRename} onCancel={onRenamed} />
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-expanded={expanded}
      title={project.name}
      onClick={handleClick}
      className="max-w-full min-w-0 cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
    >
      {project.name}
    </button>
  );
}
