import { useId, type ChangeEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { ProjectDraft } from '../lib/projectDraft';

// A project's Folder field, drawn as the app's (see ProjectFolderField), whose Browse… opens the
// system's folder picker, which a review can't: here it picks a folder at once. It has its label over
// it, or none where the form says Folder itself (unlabelled).
interface FolderFieldProps {
  draft: ProjectDraft;
  unlabelled?: boolean;
}

export function FolderField({ draft, unlabelled = false }: FolderFieldProps) {
  const id = useId();
  const host = draft.host();
  const problem = draft.problems().folder;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    draft.typeFolder(event.target.value);
  }

  function handleBrowse() {
    draft.browse();
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {!unlabelled && (
        <label htmlFor={id} className={FormStyles.LABEL}>
          Folder
        </label>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          aria-label={unlabelled ? 'Folder' : undefined}
          value={draft.folder()}
          onChange={handleChange}
          autoComplete="off"
          spellCheck={false}
          placeholder={host.folderExample}
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${id}-note`}
          className={FormStyles.FIELD}
        />
        {host.local && (
          <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
            Browse…
          </button>
        )}
      </div>
      <p id={`${id}-note`} className={problem ? FormStyles.PROBLEM : FormStyles.HINT}>
        {problem ?? host.folderHint}
      </p>
    </div>
  );
}
