import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AdvancedToggle } from '@/pages/session-limit-review/components/AdvancedToggle';
import { LimitSelect } from '@/pages/session-limit-review/components/LimitSelect';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { DemoPopup } from './components/DemoPopup';

// The look of New project's fields, which these are drawn as (see NewProjectDialog).
const FIELD = 'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';

// Option A's popup: a project's settings, laid out as New project is, with its name, the
// folder it works in, which can't change, and Advanced (AdvancedToggle), folded unless
// it's what you came for (startOnAdvanced). In Advanced is Sessions at once (LimitSelect),
// with what it does under its name. Save, or Enter, hands the limit picked to onSave;
// Cancel, the ✕ and Escape leave it as it was (limit) and close the popup (onClose). The
// name only looks as if it changes here.
interface ProjectSettingsPopupProps {
  limit: number | null;
  startOnAdvanced: boolean;
  onSave: (limit: number | null) => void;
  onClose: () => void;
}

export function ProjectSettingsPopup({ limit, startOnAdvanced, onSave, onClose }: ProjectSettingsPopupProps) {
  const [name, setName] = useState(DemoProject.NAME);
  const [advancedOpen, setAdvancedOpen] = useState(startOnAdvanced);
  const [picked, setPicked] = useState(limit);
  const nameId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleCancel() {
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(picked);
  }

  return (
    <DemoPopup title="Project settings" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={nameId} className={LABEL}>
              Name
            </label>
            <input id={nameId} value={name} onChange={handleNameChange} autoComplete="off" spellCheck={false} className={FIELD} />
          </div>
          <div className="flex flex-col gap-1">
            <p className={LABEL}>Folder</p>
            <p className="text-label text-muted-foreground">{DemoProject.FOLDER}</p>
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <AdvancedToggle open={advancedOpen} limit={picked} onToggle={handleAdvancedToggle} />
            {advancedOpen && (
              <div className="flex animate-in items-start justify-between gap-6 pb-1 pl-[22px] duration-150 fade-in-0 motion-reduce:animate-none">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className={LABEL}>Sessions at once</p>
                  <p className={HINT}>How many can run at the same time. The rest wait their turn. Sessions that need you or are done don’t count.</p>
                </div>
                <LimitSelect label="Sessions at once" limit={picked} onChange={setPicked} />
              </div>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            Save
          </button>
        </div>
      </form>
    </DemoPopup>
  );
}
