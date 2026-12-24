import { useId, useRef, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ProjectSelect } from '@/components/task-page/components/ProjectSelect';
import { ColumnArea } from '@/lib/columnArea';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { SampleTasks } from '@/pages/create-task-review/lib/sampleTasks';
import { TaskText } from '@/pages/create-task-review/lib/taskText';

// The page New task opens in A: a task's page as it is today (TaskPage), its name as the
// heading, its project and its description, headed New task, and ending in Cancel and
// Create task. What you write is a draft (demo), and no task until Create task, or
// Ctrl/Cmd+Enter, makes it one and goes back to the table. With no name it makes none,
// and says so under the name, with the cursor in it. Enter in the name goes on to the
// description. Tasks, over the page, leaves it and keeps the draft; Cancel drops it.
//
// Its look is TaskPage's, with a foot under the description: a hairline, then the two
// buttons at the column's right end, as a dialog has them, 8px apart, at a page's size.
// The foot stays at the panel's bottom edge while a long description scrolls behind it.
interface NewTaskPageProps {
  demo: DemoTasks;
}

export function NewTaskPage({ demo }: NewTaskPageProps) {
  const projectFieldId = useId();
  const problemId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const draft = demo.draft();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    demo.write({ name: event.target.value });
  }

  function handleNameKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    descriptionRef.current?.focus();
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    demo.write({ description: event.target.value });
  }

  function handleProjectChange(projectId: number | null) {
    demo.write({ projectId });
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

  function create() {
    if (!demo.create()) nameRef.current?.focus();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center px-2">
        <button type="button" onClick={demo.stopWriting} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Tasks
        </button>
      </div>
      <div ref={ColumnArea.ref} className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate className="centre-column flex flex-col px-6 pt-8">
          <div className="flex flex-col gap-5 px-4">
            <div className="flex flex-col gap-1.5">
              <p className="text-small font-medium text-muted-foreground">New task</p>
              <input
                ref={nameRef}
                autoFocus={demo.takesCursor()}
                aria-label="Name"
                aria-invalid={demo.isNameMissing() || undefined}
                aria-describedby={demo.isNameMissing() ? problemId : undefined}
                value={draft.name}
                onChange={handleNameChange}
                onKeyDown={handleNameKeyDown}
                maxLength={TaskText.MAX_NAME}
                autoComplete="off"
                placeholder="Task name"
                className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
              />
              {demo.isNameMissing() && (
                <p id={problemId} role="alert" className="text-small-relaxed text-destructive">
                  Give the task a name.
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor={projectFieldId} className="text-control text-muted-foreground">
                Project
              </label>
              <ProjectSelect id={projectFieldId} projects={SampleTasks.PROJECTS} projectId={draft.projectId} onChange={handleProjectChange} />
            </div>
            <div className="h-px bg-divider" />
            <textarea
              ref={descriptionRef}
              aria-label="Description"
              value={draft.description}
              onChange={handleDescriptionChange}
              placeholder="Add a description: what Claude should do, and how you'll know it's done."
              className="min-h-[10lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content selection:bg-selection selection:text-foreground placeholder:text-passive"
            />
          </div>
          <div className="sticky bottom-0 mx-4 mt-5 flex items-center justify-end gap-2 border-t border-divider bg-background py-3">
            <button type="button" onClick={demo.cancel} className={PageButtons.SECONDARY_SM}>
              Cancel
            </button>
            <button type="submit" title="Create task (Ctrl+Enter)" className={PageButtons.PRIMARY_SM}>
              Create task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
