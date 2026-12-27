import { useId, useRef, useState, type ChangeEvent, type FormEvent, type createRef } from 'react';
import { flushSync } from 'react-dom';
import { DIALOG_BUTTONS, DialogClose } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { ProjectFolderSettings, ProjectHost } from '@/lib/bridge';
import { ProjectFolderField } from '@/components/project-folder-field/ProjectFolderField';
import { ProjectFolders } from '@/components/project-folder-field/lib/projectFolders';
import { ProjectAdvancedSection } from '@/components/project-advanced-section/ProjectAdvancedSection';
import { LimitDraft } from '@/components/project-advanced-section/lib/limitDraft';

// The longest name you can type, in characters, as long as a project's is (see
// ItemName.from).
const MAX_NAME = 100;

// A project's settings in its dialog (project; see ProjectSettingsDialog), laid out as New
// project is: its name; the folder its sessions start in, on the host it's on, if it's on one
// (host), as New project takes it (ProjectFolderField); and Advanced (ProjectAdvancedSection), as New project has it,
// collapsed unless it starts expanded (startsOnLimit), with the limit on its concurrent
// sessions. numberRef is for the limit's number field, which the dialog may focus.
//
// Save, or Enter in a field, hands the name, the folder and the limit to onSave. A folder
// that has changed is checked first, as New project checks it, as Claude can't start in one
// that isn't there; one that hasn't isn't, so the rest can change while the host is
// offline. With a new one goes whether the one the project had isn't there any more
// (folderGone). While any of them can't be saved, it says how to fix it instead, in red, with
// the cursor in the first of them and Advanced expanded for the limit. Cancel closes the
// dialog, which saves nothing, even while the folder is being checked.
interface ProjectSettingsFormProps {
  project: ProjectFolderSettings;
  host?: ProjectHost;
  startsOnLimit: boolean;
  numberRef: ReturnType<typeof createRef<HTMLInputElement>>;
  onSave: (settings: ProjectFolderSettings) => void;
}

export function ProjectSettingsForm({ project, host, startsOnLimit, numberRef, onSave }: ProjectSettingsFormProps) {
  const [name, setName] = useState(project.name);
  const [folder, setFolder] = useState(project.path);
  const [limit, setLimit] = useState(() => LimitDraft.of(project.maxConcurrentSessions));
  const [advancedOpen, setAdvancedOpen] = useState(startsOnLimit);
  // What Save found it couldn't save, until it changes.
  const [nameMissing, setNameMissing] = useState(false);
  const [folderProblem, setFolderProblem] = useState<string>();
  const [checking, setChecking] = useState(false);
  const [limitWrong, setLimitWrong] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const nameId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setNameMissing(false);
  }

  function handleFolderChange(next: string) {
    setFolder(next);
    setFolderProblem(undefined);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleLimitChange(next: LimitDraft) {
    setLimit(next);
    setLimitWrong(false);
  }

  // Whether the folder typed in is there (see ProjectFolders.check), and whether the one the
  // project had isn't any more (folderGone), as when you've moved it.
  async function checkFolder() {
    setChecking(true);
    const [found, before] = await Promise.all([ProjectFolders.check(folder, host), ProjectFolders.check(project.path, host)]);
    setChecking(false);
    return { ...found, folderGone: before.error !== undefined };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking) return;
    const form = event.currentTarget;
    const missing = name.trim() === '';
    const wrong = !limit.canSave();
    const found = folder.trim() === project.path ? undefined : await checkFolder();
    // The dialog has closed meanwhile.
    if (!form.isConnected) return;
    const problem = found?.error;
    const path = found?.path ?? project.path;
    if (!missing && !problem && !wrong) {
      onSave({ name: name.trim(), path, maxConcurrentSessions: limit.limit(), folderGone: found?.folderGone });
      return;
    }
    // Drawn at once, so the number field is there to focus.
    flushSync(() => {
      setNameMissing(missing);
      setFolderProblem(problem);
      setLimitWrong(wrong);
      if (wrong) setAdvancedOpen(true);
    });
    let field = numberRef.current;
    if (missing) field = nameRef.current;
    else if (problem) field = folderRef.current;
    field?.focus();
    field?.select();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
        <div className="flex flex-col gap-2">
          <label htmlFor={nameId} className={FormStyles.LABEL}>
            Name
          </label>
          <input
            ref={nameRef}
            id={nameId}
            value={name}
            onChange={handleNameChange}
            maxLength={MAX_NAME}
            autoComplete="off"
            spellCheck={false}
            placeholder="My project"
            aria-invalid={nameMissing || undefined}
            aria-describedby={nameMissing ? `${nameId}-problem` : undefined}
            className={FormStyles.FIELD}
          />
          {nameMissing && (
            <p id={`${nameId}-problem`} className={FormStyles.PROBLEM}>
              Give the project a name.
            </p>
          )}
        </div>
        <ProjectFolderField folder={folder} host={host} problem={folderProblem} inputRef={folderRef} onChange={handleFolderChange} />
        <ProjectAdvancedSection
          open={advancedOpen}
          limit={limit}
          wrong={limitWrong}
          numberRef={numberRef}
          onToggle={handleAdvancedToggle}
          onLimitChange={handleLimitChange}
        />
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
        </DialogClose>
        <button type="submit" disabled={checking} className={DIALOG_BUTTONS.primary}>
          Save
        </button>
      </div>
    </form>
  );
}
