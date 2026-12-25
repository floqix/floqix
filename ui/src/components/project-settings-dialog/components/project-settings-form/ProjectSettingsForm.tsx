import { useId, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { DIALOG_BUTTONS, DialogClose } from '@/components/common/dialog/Dialog';
import type { Project } from '@/lib/bridge';
import { AdvancedToggle } from './components/AdvancedToggle';
import { LimitRadioGroup } from './components/limit-radio-group/LimitRadioGroup';
import { LimitDraft } from './lib/limitDraft';

// The longest name you can type, in characters, as long as a project's is (see
// Sessions.titleFrom).
const MAX_NAME = 100;

// The label of a field, as New project's are (see NewProjectDialog).
const LABEL = 'text-control font-semibold text-foreground';

// A project's settings in its dialog (project; see ProjectSettingsDialog), laid out as New
// project is: its name; the folder it works in, on the host it's on, if it's on one (host),
// which can't change; and, below a line, Advanced (AdvancedToggle), collapsed unless it
// starts expanded (startsOnLimit), with the limit on its concurrent sessions
// (LimitRadioGroup), which is disabled for a project on the local machine, as only one in a
// container or on an SSH host can have a limit. numberRef is for the limit's number field,
// which the dialog may focus.
//
// Save, or Enter in a field, hands the name and the limit to onSave. While either can't be
// saved, it says how to fix it instead, in red, with the cursor in the first of them and
// Advanced expanded for the limit. Cancel closes the dialog.
interface ProjectSettingsFormProps {
  project: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>;
  host?: string;
  startsOnLimit: boolean;
  numberRef: RefObject<HTMLInputElement | null>;
  onSave: (settings: Pick<Project, 'name' | 'maxConcurrentSessions'>) => void;
}

export function ProjectSettingsForm({ project, host, startsOnLimit, numberRef, onSave }: ProjectSettingsFormProps) {
  const onHost = host !== undefined;
  const [name, setName] = useState(project.name);
  const [limit, setLimit] = useState(() => LimitDraft.of(onHost ? project.maxConcurrentSessions : undefined));
  const [advancedOpen, setAdvancedOpen] = useState(startsOnLimit);
  // What Save found it couldn't save, until it changes.
  const [nameMissing, setNameMissing] = useState(false);
  const [limitWrong, setLimitWrong] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setNameMissing(false);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleLimitChange(next: LimitDraft) {
    setLimit(next);
    setLimitWrong(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = name.trim() === '';
    const wrong = !limit.canSave();
    if (!missing && !wrong) {
      onSave({ name: name.trim(), maxConcurrentSessions: limit.limit() });
      return;
    }
    // Drawn at once, so the number field is there to focus.
    flushSync(() => {
      setNameMissing(missing);
      setLimitWrong(wrong);
      if (wrong) setAdvancedOpen(true);
    });
    const field = missing ? nameRef.current : numberRef.current;
    field?.focus();
    field?.select();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
        <div className="flex flex-col gap-2">
          <label htmlFor={nameId} className={LABEL}>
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
            aria-invalid={nameMissing || undefined}
            aria-describedby={nameMissing ? `${nameId}-problem` : undefined}
            className="h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none aria-invalid:border-destructive"
          />
          {nameMissing && (
            <p id={`${nameId}-problem`} className="text-small-relaxed text-destructive">
              Give the project a name.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <p className={LABEL}>Folder</p>
          <p className="text-label break-words text-muted-foreground">{host ? `${project.path} on ${host}` : project.path}</p>
        </div>
        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <AdvancedToggle open={advancedOpen} limit={limit.canSave() ? limit.limit() : undefined} onToggle={handleAdvancedToggle} />
          {/* In line with the word above, past the chevron. */}
          {advancedOpen && (
            <div className="animate-in pb-1 pl-[22px] duration-150 fade-in-0 motion-reduce:animate-none">
              <LimitRadioGroup draft={limit} wrong={limitWrong} disabled={!onHost} numberRef={numberRef} onChange={handleLimitChange} />
            </div>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
        </DialogClose>
        <button type="submit" className={DIALOG_BUTTONS.primary}>
          Save
        </button>
      </div>
    </form>
  );
}
