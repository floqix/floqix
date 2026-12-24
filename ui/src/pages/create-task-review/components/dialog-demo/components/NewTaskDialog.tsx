import { useId, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { ProjectSelect } from '@/components/task-page/components/ProjectSelect';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { SampleTasks } from '@/pages/create-task-review/lib/sampleTasks';
import { TaskText } from '@/pages/create-task-review/lib/taskText';
import { DemoDialog } from './DemoDialog';

// The look of the dialog's fields, as New project's: 32px with 8px corners, no edge until
// it's wrong, then red, and a 2% near-black fill, with 14px near-black text and grey
// placeholder; the description's the same, five lines tall, scrolling past ten; each label
// above its field in 13px semibold near-black; and what's wrong under it in 12px red.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const AREA =
  'max-h-[calc(10lh+18px)] min-h-[calc(5lh+18px)] w-full min-w-0 resize-none rounded-md border border-transparent bg-field px-3 py-2 text-label text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] placeholder:text-muted-foreground';
const LABEL = 'text-control font-semibold text-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// The dialog New task opens in B, while the demo's form is open (demo), drawn as New
// project's: Name, Description and Project, then Cancel and Create task. Create task,
// Enter in the name, or Ctrl/Cmd+Enter anywhere in it, makes the task and closes it, or
// with Create another checked, empties it for the next one and says which it made. With no
// name it makes none, and says so under the name. The ✕, Escape or a click outside close
// it and keep what's written for the next time it opens, as Linear does; Cancel drops it.
interface NewTaskDialogProps {
  demo: DemoTasks;
}

export function NewTaskDialog({ demo }: NewTaskDialogProps) {
  const [another, setAnother] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const descriptionId = useId();
  const projectFieldId = useId();
  const draft = demo.draft();
  const createdId = demo.createdId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    demo.write({ name: event.target.value });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    demo.write({ description: event.target.value });
  }

  function handleProjectChange(projectId: number | null) {
    demo.write({ projectId });
  }

  function handleAnotherChange(checked: boolean | 'indeterminate') {
    setAnother(checked === true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    create();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create();
  }

  // The cursor goes to the name when there's none, or for the next task.
  function create() {
    if (!demo.create(another) || another) nameRef.current?.focus();
  }

  return (
    <DemoDialog title="New task" onClose={demo.stopWriting}>
      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={nameId} className={LABEL}>
              Name
            </label>
            <input
              ref={nameRef}
              id={nameId}
              autoFocus={demo.takesCursor()}
              value={draft.name}
              onChange={handleNameChange}
              maxLength={TaskText.MAX_NAME}
              autoComplete="off"
              placeholder="Fix the crash on an empty recipe file"
              aria-invalid={demo.isNameMissing() || undefined}
              aria-describedby={demo.isNameMissing() ? `${nameId}-problem` : undefined}
              className={FIELD}
            />
            {demo.isNameMissing() && (
              <p id={`${nameId}-problem`} role="alert" className={PROBLEM}>
                Give the task a name.
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={descriptionId} className={LABEL}>
              Description
            </label>
            <textarea
              id={descriptionId}
              value={draft.description}
              onChange={handleDescriptionChange}
              placeholder="What Claude should do, and how you'll know it's done."
              className={AREA}
            />
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor={projectFieldId} className={LABEL}>
              Project
            </label>
            <ProjectSelect id={projectFieldId} projects={SampleTasks.PROJECTS} projectId={draft.projectId} onChange={handleProjectChange} />
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 p-4 pt-5">
          <label className="ml-1 flex cursor-pointer items-center gap-2 text-small text-muted-foreground">
            <Checkbox checked={another} onCheckedChange={handleAnotherChange} />
            Create another
          </label>
          <p role="status" className="min-w-0 flex-1 truncate text-small text-muted-foreground">
            {another && createdId !== null && `· Created T-${createdId}`}
          </p>
          <button type="button" onClick={demo.cancel} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" title="Create task (Ctrl+Enter)" className={DIALOG_BUTTONS.primary}>
            Create task
          </button>
        </div>
      </form>
    </DemoDialog>
  );
}
