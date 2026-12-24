import { useId, useState, type ChangeEvent, type ComponentType, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { LimitDraft } from '@/pages/session-limit-review/lib/LimitDraft';
import { ConcurrencyLimit } from '@/pages/session-limit-review/lib/concurrencyLimit';
import { AdvancedToggle } from './components/AdvancedToggle';
import { DemoDialog } from './components/DemoDialog';

// The look of New project's fields, which these are drawn as (see NewProjectDialog).
const FIELD = 'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground';
const LABEL = 'text-control font-semibold text-foreground';

// An option's setting for the limit: it shows what the dialog has for it so far (draft), or
// that its number can't be saved (wrong), and reports each change.
export type LimitControl = ComponentType<{ draft: LimitDraft; wrong: boolean; onChange: (draft: LimitDraft) => void }>;

// A project's settings, laid out as New project is: its name, the folder it works in, which
// can't change, and Advanced (AdvancedToggle), collapsed unless startOnAdvanced is set, with
// the limit on concurrent sessions in it (Control), which starts as the project has it
// (limit). Save, or Enter, hands the limit entered to onSave. When its number can't be
// saved, the setting says so instead, with Advanced expanded. Cancel, the ✕ and Escape
// change nothing and close the dialog (onClose). The name only looks as if it changes here.
interface ProjectSettingsDialogProps {
  name: string;
  folder: string;
  limit: number | null;
  Control: LimitControl;
  startOnAdvanced: boolean;
  onSave: (limit: number | null) => void;
  onClose: () => void;
}

export function ProjectSettingsDialog({ name, folder, limit, Control, startOnAdvanced, onSave, onClose }: ProjectSettingsDialogProps) {
  const [newName, setNewName] = useState(name);
  const [advancedOpen, setAdvancedOpen] = useState(startOnAdvanced);
  const [draft, setDraft] = useState(() => ConcurrencyLimit.toDraft(limit));
  // Whether Save found a number it can't save, which hasn't changed since.
  const [wrong, setWrong] = useState(false);
  const nameId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setNewName(event.target.value);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleDraftChange(next: LimitDraft) {
    setDraft(next);
    setWrong(false);
  }

  function handleCancel() {
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ConcurrencyLimit.canSave(draft)) onSave(ConcurrencyLimit.fromDraft(draft));
    else {
      setWrong(true);
      setAdvancedOpen(true);
    }
  }

  return (
    <DemoDialog title="Project settings" startFocused={!startOnAdvanced} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="flex flex-col gap-5 px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={nameId} className={LABEL}>
              Name
            </label>
            <input id={nameId} value={newName} onChange={handleNameChange} autoComplete="off" spellCheck={false} className={FIELD} />
          </div>
          <div className="flex flex-col gap-1">
            <p className={LABEL}>Folder</p>
            <p className="text-label text-muted-foreground">{folder}</p>
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <AdvancedToggle open={advancedOpen} limit={ConcurrencyLimit.canSave(draft) ? ConcurrencyLimit.fromDraft(draft) : null} onToggle={handleAdvancedToggle} />
            {advancedOpen && (
              <div className="animate-in pb-1 pl-[22px] duration-150 fade-in-0 motion-reduce:animate-none">
                <Control draft={draft} wrong={wrong} onChange={handleDraftChange} />
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            Save
          </button>
        </div>
      </form>
    </DemoDialog>
  );
}
