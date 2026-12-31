import { useId, useRef, useState, type ChangeEvent, type FormEvent, type createRef } from 'react';
import { flushSync } from 'react-dom';
import { FormStyles } from '@/components/common/lib/formStyles';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ProjectAdvancedSection } from '@/components/project-advanced-section/ProjectAdvancedSection';
import { LimitDraft } from '@/components/project-advanced-section/lib/limitDraft';
import { ProjectFolderField } from '@/components/project-folder-field/ProjectFolderField';
import { ProjectFolders } from '@/components/project-folder-field/lib/projectFolders';
import { SavedNote } from '@/components/SavedNote';
import type { ProjectFolderSettings, ProjectHost } from '@/lib/bridge';

// The longest name you can type, in characters, as long as a project's is (see
// ItemName.from).
const MAX_NAME = 100;

// The Settings tab of a project's page (project), laid out as New project is: its name; the folder
// its sessions start in, on the host it's on, if it's on one (host), as New project takes it
// (ProjectFolderField); and Advanced (ProjectAdvancedSection), as New project has it, collapsed
// unless it starts expanded (startsOnLimit), with the limit on its concurrent sessions. numberRef is
// for the limit's number field, which the page may focus.
//
// Each field shows what the project has until you type in it, so a name you give the project
// elsewhere, such as in the sidebar, shows here too. Save, or Enter in a field, hands the name, the
// folder and the limit to onSave, and says so beside it (SavedNote) until you change something. A
// folder that has changed is checked first, as New project checks it, as Claude can't start in one
// that isn't there; one that hasn't isn't, so the rest can change while the host is offline. With a
// new one goes whether the one the project had isn't there any more (folderGone). While any of them
// can't be saved, it says how to fix it instead, in red, with the cursor in the first of them and
// Advanced expanded for the limit.
//
// Its look: the fields 20px apart, as in New project, and Save at the bottom right, 12px after what
// it says.
interface ProjectSettingsTabProps {
  project: ProjectFolderSettings;
  host?: ProjectHost;
  startsOnLimit: boolean;
  numberRef: ReturnType<typeof createRef<HTMLInputElement>>;
  onSave: (settings: ProjectFolderSettings) => void;
}

export function ProjectSettingsTab({ project, host, startsOnLimit, numberRef, onSave }: ProjectSettingsTabProps) {
  // What you've typed or picked since the last Save.
  const [typedName, setTypedName] = useState<string>();
  const [typedFolder, setTypedFolder] = useState<string>();
  const [changedLimit, setChangedLimit] = useState<LimitDraft>();
  const [advancedOpen, setAdvancedOpen] = useState(startsOnLimit);
  // What Save found it couldn't save, until it changes.
  const [nameMissing, setNameMissing] = useState(false);
  const [folderProblem, setFolderProblem] = useState<string>();
  const [limitWrong, setLimitWrong] = useState(false);
  const [checking, setChecking] = useState(false);
  const [saved, setSaved] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const name = typedName ?? project.name;
  const folder = typedFolder ?? project.path;
  const limit = changedLimit ?? LimitDraft.of(project.maxConcurrentSessions);
  const changed = typedName !== undefined || typedFolder !== undefined || changedLimit !== undefined;

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setTypedName(event.target.value);
    setNameMissing(false);
  }

  function handleFolderChange(next: string) {
    setTypedFolder(next);
    setFolderProblem(undefined);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleLimitChange(next: LimitDraft) {
    setChangedLimit(next);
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

  // Saved, the fields show what the project has again, but for one you've typed in meanwhile.
  function save(settings: ProjectFolderSettings) {
    onSave(settings);
    setTypedName((now) => (now === typedName ? undefined : now));
    setTypedFolder((now) => (now === typedFolder ? undefined : now));
    setChangedLimit((now) => (now === changedLimit ? undefined : now));
    setSaved(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking) return;
    const form = event.currentTarget;
    const missing = name.trim() === '';
    const wrong = !limit.canSave();
    const found = folder.trim() === project.path ? undefined : await checkFolder();
    // You've gone back from the page meanwhile.
    if (!form.isConnected) return;
    const problem = found?.error;
    const path = found?.path ?? project.path;
    if (!missing && !problem && !wrong) {
      save({ name: name.trim(), path, maxConcurrentSessions: limit.limit(), folderGone: found?.folderGone });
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
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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
      <div className="flex items-center justify-end gap-3">
        <SavedNote saved={saved && !changed} />
        <button type="submit" className={PageButtons.PRIMARY_SM}>
          Save
        </button>
      </div>
    </form>
  );
}
