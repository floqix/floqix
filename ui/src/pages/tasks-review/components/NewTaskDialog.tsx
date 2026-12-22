import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { SampleTasks } from '@/pages/tasks-review/lib/sampleTasks';

// The longest title a task takes, in characters, as long as a session's.
const MAX_TITLE = 100;

// The look of the popup's fields, as New project's: a 32px field with 8px corners, no
// edge until it's wrong, then red, and a 2% near-black fill, with 14px near-black text
// and grey placeholder; the description's field the same, four lines tall; each label
// above its field in 13px semibold near-black, 8px away; and under it what's wrong in
// 12px red. Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const AREA =
  'w-full min-w-0 resize-none rounded-md border border-transparent bg-field px-3 py-2 text-label text-foreground outline-none placeholder:text-muted-foreground';
const LABEL = 'text-control font-semibold text-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// The popup the Tasks heading's + opens, while open is set: the task's title and what to
// do (its description), as a Jira issue's summary and description. Create task, or Enter
// in the title, checks there's a title, then hands the task to onCreate(title,
// description); otherwise it says under the title what's missing, until it changes.
// Cancel, the ✕, Escape or a click outside close it through onOpenChange(false). It
// opens empty, with the title's field focused.
//
// It is the app's popup (Dialog), 560px wide, as New project is, its fields 20px apart,
// with Cancel and the near-black Create task at the bottom right. In the app it would
// also ask which project the task is for; here, every task is for pantry.
interface NewTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (title: string, description: string) => void;
}

export function NewTaskDialog({ open, onOpenChange, onCreate }: NewTaskDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [titleMissing, setTitleMissing] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setTitle('');
    setDescription('');
    setTitleMissing(false);
  }, [open]);

  function handleTitleChange(event: ChangeEvent<HTMLInputElement>) {
    setTitle(event.target.value);
    setTitleMissing(false);
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDescription(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleMissing(true);
      return;
    }
    onCreate(trimmed, description.trim());
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="New task"
      description={`A ticket for Claude, which it works on in ${SampleTasks.PROJECT}'s folder once you start it.`}
      wide
      focusOnOpen={titleRef}
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={titleId} className={LABEL}>
              Title
            </label>
            <input
              ref={titleRef}
              id={titleId}
              value={title}
              onChange={handleTitleChange}
              maxLength={MAX_TITLE}
              autoComplete="off"
              placeholder="Fix the crash on an empty recipe file"
              aria-invalid={titleMissing ? true : undefined}
              aria-describedby={titleMissing ? `${titleId}-problem` : undefined}
              className={FIELD}
            />
            {titleMissing && (
              <p id={`${titleId}-problem`} className={PROBLEM}>
                Give the task a title.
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
              rows={4}
              placeholder="What Claude should do, and how you'll know it's done."
              className={AREA}
            />
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <DialogClose asChild>
            <button type="button" className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
          </DialogClose>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            Create task
          </button>
        </div>
      </form>
    </Dialog>
  );
}
