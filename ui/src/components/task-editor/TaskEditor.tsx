import { useId, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Project } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { ProjectSelect } from './components/ProjectSelect';
import { DescriptionCursor } from './lib/descriptionCursor';
import type { TaskText } from './lib/taskText';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// What a name matches unless it's only spaces, in a pattern attribute's own syntax.
const NOT_BLANK = '.*\\S.*';

// What a task is written in, in the chat's place, which a task's page (TaskPage) and the
// page New task opens (NewTaskPage) are drawn with: what the page is (label), such as
// "Task", in small grey, then the task's name as the page's heading, typed straight into,
// the project it's for under it (ProjectSelect: the one of projects whose ID is projectId,
// or none for null), and under a line its description, which grows as you write. Enter in
// the name goes on to the description. The name and the description are kept as text says
// (see TaskText), and the project goes to onProjectChange as you pick it. It opens with
// the cursor at the end of the name or the description (cursorIn), ready to type on, which
// also shows that the fields, which have no box, can be typed in. Tasks, over it, goes back
// to the Tasks page (onBack). note is what the page says across from Tasks, and foot holds
// the buttons it ends in, if it has any.
//
// A task needs a name. In a form, as on the page New task opens, submitting it without one
// asks for it instead, in red under the name, with the cursor there, until you type one.
//
// Its look: Tasks is a quiet button with a chevron before it, in a 40px bar across the
// top, 8px in, with the note at its other end, 16px in. Under it, the page scrolls on its
// own, with a thin scrollbar, in the panel's column (centre-column), which stays put as
// the panels beside it change (see ColumnArea.ref), 40px in at the sides, 32px from the
// bar and, without a foot, 48px from its end. The name is in the pages' 21px semibold
// heading, with "Task name" in light grey while it's empty, 6px under the label; Project,
// in 13px grey, sits 12px before its 28px button; and the description is in the 14px body
// text, ten lines tall at least, with its placeholder in light grey. They're 20px apart,
// with a hairline between the project and the description. The fields have no box, so the
// page reads as the task itself; text is selected in the light selection blue, as a
// renamed session's name is. The foot is a bar 20px under the description, with a hairline
// over it and its buttons at the right, 8px apart, as a dialog has them. It stays at the
// page's bottom edge while a long description scrolls behind it, and the line you type on
// stays clear of it.
interface TaskEditorProps {
  label: string;
  text: TaskText;
  projects: Project[];
  projectId: number | null;
  cursorIn: 'name' | 'description';
  note?: ReactNode;
  foot?: ReactNode;
  onProjectChange: (projectId: number | null) => void;
  onBack: () => void;
}

export function TaskEditor({ label, text, projects, projectId, cursorIn, note, foot, onProjectChange, onBack }: TaskEditorProps) {
  const projectFieldId = useId();
  const problemId = useId();
  const descriptionCursor = DescriptionCursor.useDescriptionCursor(cursorIn === 'description');
  const [nameMissing, setNameMissing] = useState(false);

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setNameMissing(false);
    text.type({ name: event.target.value });
  }

  // Enter goes on to the description, but for one that ends a word in an input method, as
  // for Japanese, and for Ctrl+Enter or Cmd+Enter, which is the form's.
  function handleNameKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    descriptionCursor.toEnd();
  }

  // The form was submitted without a name. The browser would say so in a bubble of its own.
  function handleNameInvalid(event: FormEvent<HTMLInputElement>) {
    event.preventDefault();
    event.currentTarget.focus();
    setNameMissing(true);
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    text.type({ description: event.target.value });
  }

  // Leaving a field hands on what was typed in it at once, before whatever took the focus
  // goes on, such as a click on another row of the sidebar.
  function handleBlur() {
    text.leave();
  }

  function handleBack() {
    onBack();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Tasks
        </button>
        {note}
      </div>
      <div
        ref={ColumnArea.ref}
        className={`min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] ${foot ? 'scroll-pb-16' : ''}`}
      >
        <div className="centre-column flex flex-col px-6 pt-8">
          <div className="flex flex-col gap-5 px-4 last:pb-12">
            <div className="flex flex-col gap-1.5">
              <p className="text-small font-medium text-muted-foreground">{label}</p>
              <input
                autoFocus={cursorIn === 'name'}
                required
                pattern={NOT_BLANK}
                aria-label="Name"
                aria-invalid={nameMissing}
                aria-describedby={nameMissing ? problemId : undefined}
                value={text.name()}
                onChange={handleNameChange}
                onKeyDown={handleNameKeyDown}
                onInvalid={handleNameInvalid}
                onBlur={handleBlur}
                maxLength={MAX_NAME}
                autoComplete="off"
                placeholder="Task name"
                className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
              />
              {nameMissing && (
                <p id={problemId} role="alert" className="text-small-relaxed text-destructive">
                  Give the task a name.
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor={projectFieldId} className="text-control text-muted-foreground">
                Project
              </label>
              <ProjectSelect id={projectFieldId} projects={projects} projectId={projectId} onChange={onProjectChange} />
            </div>
            <div className="h-px bg-divider" />
            <textarea
              ref={descriptionCursor.ref}
              aria-label="Description"
              value={text.description()}
              onChange={handleDescriptionChange}
              onBlur={handleBlur}
              placeholder="Add a description: what Claude should do, and how you'll know it's done."
              className="min-h-[10lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content selection:bg-selection selection:text-foreground placeholder:text-passive"
            />
          </div>
          {foot && (
            <div className="sticky bottom-0 mx-4 mt-5 flex items-center justify-end gap-2 border-t border-divider bg-background py-3">
              {foot}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
