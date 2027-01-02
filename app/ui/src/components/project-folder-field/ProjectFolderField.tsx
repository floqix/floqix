import { useId, type ChangeEvent, type createRef } from 'react';
import { MountedFolder } from '../../../../host/src/host/container/mountedFolder';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { FolderHost } from '@/lib/bridge';

// An example of a folder's absolute path on this system, to show in the empty field.
const FOLDER_EXAMPLE = window.appWindow?.platform === 'win32' ? 'C:\\Users\\you\\code\\my-project' : '/Users/you/code/my-project';

// An example of a folder's absolute path on a container or SSH host, to show in the empty
// field.
const HOST_FOLDER_EXAMPLE = '/home/you/code/my-project';

// A project's Folder field, the same in New project and on the project's page: the folder its
// sessions start in (folder), on the host it's on (host), or on the local machine when that's
// undefined. On the local machine it's typed in or picked with Browse…, which opens the
// system's folder picker (see ProjectFolderField.main.ts) and hands the folder picked to
// onChange and onBrowse. On a container or SSH host, it's its absolute path there, typed in,
// as the app can't browse a host's folders yet. Under it, a hint, which says where the folder
// mounted in a container is, if there's one, or what's wrong with it (problem), in red. inputRef
// is for the field, which its form may focus.
interface ProjectFolderFieldProps {
  folder: string;
  host?: FolderHost;
  problem?: string;
  inputRef: ReturnType<typeof createRef<HTMLInputElement>>;
  onChange: (folder: string) => void;
  onBrowse?: (folder: string) => void;
}

export function ProjectFolderField({ folder, host, problem, inputRef, onChange, onBrowse }: ProjectFolderFieldProps) {
  const folderId = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  async function handleBrowse() {
    const { folder: chosen } = await window.projects.chooseFolder(folder);
    if (!chosen) return;
    onChange(chosen);
    onBrowse?.(chosen);
  }

  let hint = 'A folder that is already there, such as a repository you work in.';
  if (host?.linux) hint = `Its absolute path on ${host.name}, such as a repository you work in there.`;
  else if (host) {
    const mounted = host.mount === undefined ? '' : `, such as ${MountedFolder.TARGET}, where the host's folder is mounted`;
    hint = `Its absolute path in the container on ${host.name}${mounted}. Only what's in /home/claude and /workspace stays when the container is recreated.`;
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={folderId} className={FormStyles.LABEL}>
        Folder
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id={folderId}
          value={folder}
          onChange={handleChange}
          autoComplete="off"
          spellCheck={false}
          placeholder={host ? HOST_FOLDER_EXAMPLE : FOLDER_EXAMPLE}
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${folderId}-note`}
          className={FormStyles.FIELD}
        />
        {!host && (
          <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
            Browse…
          </button>
        )}
      </div>
      <p id={`${folderId}-note`} className={problem ? FormStyles.PROBLEM : FormStyles.HINT}>
        {problem ?? hint}
      </p>
    </div>
  );
}
