import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { ProjectSelect } from '@/pages/task-editing-review/components/ProjectSelect';
import type { DemoTask } from '@/pages/task-editing-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/task-editing-review/lib/sampleTasks';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// The look of the popup's fields, as New project's: a 32px field with 8px corners, no
// edge until it's wrong, then red, and a 2% near-black fill, with 14px near-black text
// and grey placeholder; the description's field the same, five lines tall, scrolling
// with a thin scrollbar past that; each label above its field in 13px semibold
// near-black, 8px away; and under it a hint in 12px grey, or what's wrong in 12px red.
// Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const AREA =
  'w-full min-w-0 resize-none rounded-md border border-transparent bg-field px-3 py-2 text-label text-foreground outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] placeholder:text-muted-foreground';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// The popup a task is written in, while open is set: New task, which the Tasks heading's
// + opens, or with a task given (task), Edit task, which opens with its fields filled in.
// Its fields are the task's name, its description, and its project (ProjectSelect), No
// project to start with, with a line under it that says what the choice means.
//
// Create task, or Save for a task given, or Enter in the name, checks there's a name and
// then hands the fields to onSave({ name, description, projectId }); otherwise it says
// under the name what's missing, until it changes. Cancel, the ✕, Escape or a click
// outside close it through onOpenChange(false), keeping nothing. It opens with the name's
// field focused.
//
// It is the app's popup (Dialog), 560px wide, as New project is: the fields 20px apart,
// 20px in from the panel's sides, the Project row with its label at the left and the
// button at the right, as New project's Machine row has them, and Cancel and the
// near-black Create task or Save at the bottom right, 8px apart.
interface TaskDialogProps {
  open: boolean;
  task?: DemoTask;
  onOpenChange: (open: boolean) => void;
  onSave: (fields: Omit<DemoTask, 'id'>) => void;
}

export function TaskDialog({ open, task, onOpenChange, onSave }: TaskDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState<number | null>(null);
  const [nameMissing, setNameMissing] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const descriptionId = useId();
  const projectFieldId = useId();
  const projectName = SampleTasks.projectName(projectId);

  // Filled in from the task, or empty, each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setName(task?.name ?? '');
    setDescription(task?.description ?? '');
    setProjectId(task?.projectId ?? null);
    setNameMissing(false);
  }, [open]);

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setNameMissing(false);
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDescription(event.target.value);
  }

  function handleProjectChange(next: number | null) {
    setProjectId(next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameMissing(true);
      return;
    }
    onSave({ name: trimmed, description: description.trim(), projectId });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={task ? 'Edit task' : 'New task'}
      description={task ? undefined : 'Write down what you want Claude to do.'}
      wide
      focusOnOpen={nameRef}
    >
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
              placeholder="Fix the crash on an empty recipe file"
              aria-invalid={nameMissing ? true : undefined}
              aria-describedby={nameMissing ? `${nameId}-problem` : undefined}
              className={FIELD}
            />
            {nameMissing && (
              <p id={`${nameId}-problem`} className={PROBLEM}>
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
              value={description}
              onChange={handleDescriptionChange}
              rows={5}
              placeholder="What Claude should do, and how you'll know it's done."
              className={AREA}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={projectFieldId} className={LABEL}>
                Project
              </label>
              <ProjectSelect id={projectFieldId} projectId={projectId} size="popup" onChange={handleProjectChange} />
            </div>
            <p className={HINT}>
              {projectName ? `Claude will work on it in ${projectName}'s folder.` : "With no project, it's for a session under Sessions."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <DialogClose asChild>
            <button type="button" className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
          </DialogClose>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            {task ? 'Save' : 'Create task'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
