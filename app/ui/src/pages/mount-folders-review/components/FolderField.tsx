import { useId, type ChangeEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import { HomeWarning } from './HomeWarning';

// One folder to mount in a demo's container, which can be left out: a field for its absolute path on
// the container's machine, drawn as a project's Folder field is (see ProjectFolderField), with
// Browse… on your local machine. Under it, what leaving it empty means, or once there is one, what
// Claude may do with it and where it is in the container, or what's wrong with it, in red.
interface FolderFieldProps {
  container: DemoContainer;
}

export function FolderField({ container }: FolderFieldProps) {
  const id = useId();
  const { folders, machine } = container;
  const [mount] = folders.mounts().all();
  const problem = mount && (folders.sourceProblem(mount) ?? folders.targetProblem(mount));
  const hint = mount ? `Claude can change what's in it, and finds it at ${mount.target()} in the container.` : 'Leave it empty, and Claude sees only the container.';

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { value } = event.target;
    if (value === '' && mount) folders.remove(mount.id);
    else folders.type((mount ?? folders.newMount()).withSource(value));
  }

  function handleBrowse() {
    folders.browse(mount ?? folders.newMount());
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={FormStyles.LABEL}>
        Folder to mount (optional)
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={mount?.source ?? ''}
          onChange={handleChange}
          autoComplete="off"
          spellCheck={false}
          placeholder={machine.example}
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${id}-note`}
          className={FormStyles.FIELD}
        />
        {machine.isLocal && (
          <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
            Browse…
          </button>
        )}
      </div>
      <p id={`${id}-note`} className={problem ? FormStyles.PROBLEM : FormStyles.HINT}>
        {problem ?? hint}
      </p>
      {mount && folders.isHome(mount) && <HomeWarning container={container} mount={mount} />}
    </div>
  );
}
