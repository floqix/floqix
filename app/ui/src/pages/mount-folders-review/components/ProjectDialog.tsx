import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { DemoProject } from '../lib/interfaces/DemoProject';
import { DemoDialog } from './DemoDialog';

// New project on a demo's container, as the app has it, with its Name and Folder, which start as the
// first mounted folder's, when there's one. Under Folder, where a folder in a mounted one is on the
// container's machine, or the app's own hint. Create project goes on (onCreate), and Cancel, the ✕ and
// Escape close it (onClose).
interface ProjectDialogProps {
  container: DemoContainer;
  onCreate: (project: DemoProject) => void;
  onClose: () => void;
}

export function ProjectDialog({ container, onCreate, onClose }: ProjectDialogProps) {
  const id = useId();
  const [mount] = container.mounted().all();
  const [name, setName] = useState(mount?.name() ?? '');
  const [folder, setFolder] = useState(mount?.target() ?? '');
  const [asked, setAsked] = useState(false);
  const { address, name: machineName } = container.machine;
  const source = container.mounted().sourceOf(folder.trim());
  const nameProblem = asked && !name.trim() ? 'Give the project a name.' : undefined;
  const folderProblem = asked && !folder.trim().startsWith('/') ? 'Give the absolute path to the folder, starting with /.' : undefined;
  const hint = source
    ? `That's ${source} on ${machineName}, mounted in the container.`
    : `Its absolute path in the container on ${address}. Only what's in /home/claude and /workspace stays when the container is recreated.`;

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  function handleFolderChange(event: ChangeEvent<HTMLInputElement>) {
    setFolder(event.target.value);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAsked(true);
    if (name.trim() && folder.trim().startsWith('/')) onCreate({ name: name.trim(), folder: folder.trim() });
  }

  return (
    <DemoDialog title={`New project on ${address}`} description={`Its sessions run in the container on ${address}, in its folder there.`} step="project" takesFocus={container.isUsed()} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className={FormStyles.LABEL}>
              Name
            </label>
            <input
              id={`${id}-name`}
              value={name}
              onChange={handleNameChange}
              autoComplete="off"
              spellCheck={false}
              placeholder="My project"
              aria-invalid={nameProblem ? true : undefined}
              aria-describedby={nameProblem ? `${id}-name-note` : undefined}
              className={FormStyles.FIELD}
            />
            {nameProblem && (
              <p id={`${id}-name-note`} className={FormStyles.PROBLEM}>
                {nameProblem}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-folder`} className={FormStyles.LABEL}>
              Folder
            </label>
            <input
              id={`${id}-folder`}
              value={folder}
              onChange={handleFolderChange}
              autoComplete="off"
              spellCheck={false}
              placeholder="/home/you/code/my-project"
              aria-invalid={folderProblem ? true : undefined}
              aria-describedby={`${id}-folder-note`}
              className={FormStyles.FIELD}
            />
            <p id={`${id}-folder-note`} className={`${folderProblem ? FormStyles.PROBLEM : FormStyles.HINT} [overflow-wrap:anywhere]`}>
              {folderProblem ?? hint}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <button type="button" onClick={onClose} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            Create project
          </button>
        </div>
      </form>
    </DemoDialog>
  );
}
