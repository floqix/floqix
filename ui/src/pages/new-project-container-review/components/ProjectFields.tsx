import { useId, type ChangeEvent, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';
import { SampleProjects } from '@/pages/new-project-container-review/lib/sampleProjects';

// The longest name a project takes, in characters, as in New project.
const MAX_NAME = 100;

// An example of a folder's full path, to show in the empty field, one that reads the same
// on every system, as the demos run on each.
const FOLDER_EXAMPLE = '~/code/my-project';

// The look of New project's fields (see NewProjectDialog): a 32px field with 8px corners,
// no edge until it's wrong, then red, and a 2% near-black fill, with 14px near-black text
// and grey placeholder; its label above it in 13px semibold near-black, 8px away; and
// under it a hint in 12px grey, or what's wrong in 12px red. Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// New project's Name, and on this computer its Folder, as a demo draws them, 20px apart,
// as the draft has them (draft), with what's wrong with them under each. In a container
// (inContainer), the project works in /workspace there, so there's no folder to give, as
// in the app. Browse… picks the demo's folder, as a demo can't open the system's picker,
// and names the project after it while its name is empty. nameRef and folderRef are the
// fields, for the popup to focus.
interface ProjectFieldsProps {
  draft: ProjectDraft;
  inContainer: boolean;
  nameRef?: Ref<HTMLInputElement>;
  folderRef?: Ref<HTMLInputElement>;
}

export function ProjectFields({ draft, inContainer, nameRef, folderRef }: ProjectFieldsProps) {
  const nameId = useId();
  const folderId = useId();
  const problems = draft.problems();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    draft.changeName(event.target.value);
  }

  function handleFolderChange(event: ChangeEvent<HTMLInputElement>) {
    draft.changeFolder(event.target.value);
  }

  function handleBrowse() {
    draft.changeFolder(SampleProjects.BROWSED_FOLDER);
    if (!draft.name().trim()) draft.changeName(ProjectDraft.folderName(SampleProjects.BROWSED_FOLDER));
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <label htmlFor={nameId} className={LABEL}>
          Name
        </label>
        <input
          ref={nameRef}
          id={nameId}
          value={draft.name()}
          onChange={handleNameChange}
          maxLength={MAX_NAME}
          autoComplete="off"
          spellCheck={false}
          placeholder="My project"
          aria-invalid={problems.name ? true : undefined}
          aria-describedby={problems.name ? `${nameId}-problem` : undefined}
          className={FIELD}
        />
        {problems.name && (
          <p id={`${nameId}-problem`} className={PROBLEM}>
            {problems.name}
          </p>
        )}
      </div>
      {!inContainer && (
        <div className="flex flex-col gap-2">
          <label htmlFor={folderId} className={LABEL}>
            Folder
          </label>
          <div className="flex gap-2">
            <input
              ref={folderRef}
              id={folderId}
              value={draft.folder()}
              onChange={handleFolderChange}
              autoComplete="off"
              spellCheck={false}
              placeholder={FOLDER_EXAMPLE}
              aria-invalid={problems.folder ? true : undefined}
              aria-describedby={`${folderId}-note`}
              className={FIELD}
            />
            <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
              Browse…
            </button>
          </div>
          <p id={`${folderId}-note`} className={problems.folder ? PROBLEM : HINT}>
            {problems.folder ?? 'A folder that is already there, such as a repository you work in.'}
          </p>
        </div>
      )}
    </>
  );
}
