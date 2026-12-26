import { RenameField } from '@/components/common/RenameField';
import type { Project } from '@/lib/bridge';
import type { DemoSessions } from '../lib/demoSessions';

// A project's name in its row (project), a button that opens it (onOpen). While you rename it
// from its ⋮ (renaming), it's a field, as in the sidebar, until you've done so or not (onRenamed).
// A name too long for its column is truncated, on one line, or where the column leaves it less
// than 8rem, on two, as the Tasks page's names are.
interface ProjectNameProps {
  demo: DemoSessions;
  project: Project;
  renaming: boolean;
  onOpen: () => void;
  onRenamed: () => void;
}

export function ProjectName({ demo, project, renaming, onOpen, onRenamed }: ProjectNameProps) {
  function handleClick() {
    onOpen();
  }

  function handleRename(name: string) {
    demo.saveProject(project.id, { name });
    onRenamed();
  }

  if (renaming) {
    return (
      <span className="flex h-5 min-w-0 items-center">
        <RenameField currentName={project.name} onRename={handleRename} onCancel={onRenamed} />
      </span>
    );
  }

  return (
    <button
      type="button"
      title={project.name}
      onClick={handleClick}
      className="max-w-full cursor-pointer text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline @min-[8rem]:block @min-[8rem]:truncate @max-[8rem]:line-clamp-2 @max-[8rem]:wrap-anywhere"
    >
      {project.name}
    </button>
  );
}
