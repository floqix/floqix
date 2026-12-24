import { useEffect, useId, useRef, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ProjectSelect } from '@/components/task-page/components/ProjectSelect';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { SampleTasks } from '@/pages/create-task-review/lib/sampleTasks';
import { TaskText } from '@/pages/create-task-review/lib/taskText';

// The form New task opens at the table's end in C, as Todoist's Add task opens one in its
// list: a new task's name, its description, its project, then Cancel and Create task.
// Create task, Enter in the name, or Ctrl/Cmd+Enter in the description, adds the task's row
// just over the form, which stays open and empty for the next one, in the same project.
// With no name it adds none, and says so under the name. Escape closes it and keeps what's
// written (demo) for the next time; Cancel drops it.
//
// Its look: a white box with a card's hairline and 10px corners, as wide as the table; the
// name in 13px medium, as in a row, over the description in 13px, two lines tall and up to
// ten before it scrolls; and, under a hairline, the project at the left and the two
// buttons at the right, at a page's size.
interface NewTaskFormProps {
  demo: DemoTasks;
}

export function NewTaskForm({ demo }: NewTaskFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const projectFieldId = useId();
  const problemId = useId();
  const draft = demo.draft();
  const createdId = demo.createdId();
  const takesCursor = demo.takesCursor();

  // The whole form comes into view as New task opens it, and again under each row it adds,
  // but not as the review opens, which would scroll the review to it.
  useEffect(() => {
    if (takesCursor || createdId !== null) formRef.current?.scrollIntoView({ block: 'nearest' });
  }, [takesCursor, createdId]);

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    demo.write({ name: event.target.value });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    demo.write({ description: event.target.value });
  }

  function handleProjectChange(projectId: number | null) {
    demo.write({ projectId });
  }

  // Escape in the open project menu closes only the menu, which has then taken the key.
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      demo.stopWriting();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      create();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create();
  }

  // Either way the cursor goes to the name: for one that's missing, or for the next task.
  function create() {
    demo.create(true);
    nameRef.current?.focus();
  }

  return (
    <form
      ref={formRef}
      aria-label="New task"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
      className="flex scroll-mb-4 flex-col rounded-lg border border-border bg-card"
    >
      <div className="flex flex-col gap-1.5 px-3.5 pt-3 pb-2.5">
        <input
          ref={nameRef}
          autoFocus={demo.takesCursor()}
          aria-label="Name"
          aria-invalid={demo.isNameMissing() || undefined}
          aria-describedby={demo.isNameMissing() ? problemId : undefined}
          value={draft.name}
          onChange={handleNameChange}
          maxLength={TaskText.MAX_NAME}
          autoComplete="off"
          placeholder="Task name"
          className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-control font-medium text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
        />
        {demo.isNameMissing() && (
          <p id={problemId} role="alert" className="text-small-relaxed text-destructive">
            Give the task a name.
          </p>
        )}
        <textarea
          aria-label="Description"
          value={draft.description}
          onChange={handleDescriptionChange}
          placeholder="Description: what Claude should do, and how you'll know it's done."
          className="max-h-[10lh] min-h-[2lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] selection:bg-selection selection:text-foreground placeholder:text-passive"
        />
      </div>
      <div className="flex items-center gap-2 border-t border-divider p-2">
        <label htmlFor={projectFieldId} className="sr-only">
          Project
        </label>
        <ProjectSelect id={projectFieldId} projects={SampleTasks.PROJECTS} projectId={draft.projectId} onChange={handleProjectChange} />
        <div className="ml-auto flex shrink-0 gap-2">
          <button type="button" onClick={demo.cancel} className={PageButtons.SECONDARY_SM}>
            Cancel
          </button>
          <button type="submit" className={PageButtons.PRIMARY_SM}>
            Create task
          </button>
        </div>
      </div>
    </form>
  );
}
