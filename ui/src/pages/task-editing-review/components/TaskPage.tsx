import { useId, type ChangeEvent } from 'react';
import { ProjectSelect } from '@/pages/task-editing-review/components/ProjectSelect';
import type { DemoTask } from '@/pages/task-editing-review/lib/interfaces/DemoTask';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// A task open in the chat's place, as the Skills and Settings pages open there: "Task"
// in small grey, then its name as the page's heading, typed straight into, its project
// (ProjectSelect) under it, and under a line its description, which grows as you write.
// Each change goes to onChange as you type, with nothing to save, as Linear's and
// Notion's pages keep theirs. With focusName, the cursor is in the name as it opens, as
// for a task the + has just made.
//
// Its look: the page scrolls on its own, with a thin scrollbar, its column 600px at most,
// 32px in at the sides and 48px from the top. The name is in the pages' 21px semibold
// heading, with "Task name" in light grey while it's empty; Project, in 13px grey, sits
// 12px before its 28px button; and the description is in the 14px body text, ten lines
// tall at least, with its placeholder in light grey. The fields have no box, so the page
// reads as the task itself; a name is selected in the light selection blue, as a renamed
// session's is.
interface TaskPageProps {
  task: DemoTask;
  focusName?: boolean;
  onChange: (changes: Partial<Omit<DemoTask, 'id'>>) => void;
}

export function TaskPage({ task, focusName = false, onChange }: TaskPageProps) {
  const projectFieldId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({ name: event.target.value });
  }

  function handleProjectChange(projectId: number | null) {
    onChange({ projectId });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange({ description: event.target.value });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="mx-auto flex w-full max-w-[600px] flex-col gap-5 px-8 pt-12 pb-8">
        <div className="flex flex-col gap-1.5">
          <p className="text-small font-medium text-muted-foreground">Task</p>
          <input
            autoFocus={focusName}
            aria-label="Name"
            value={task.name}
            onChange={handleNameChange}
            maxLength={MAX_NAME}
            autoComplete="off"
            placeholder="Task name"
            className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
          />
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor={projectFieldId} className="text-control text-muted-foreground">
            Project
          </label>
          <ProjectSelect id={projectFieldId} projectId={task.projectId} size="page" onChange={handleProjectChange} />
        </div>
        <div className="h-px bg-divider" />
        <textarea
          aria-label="Description"
          value={task.description}
          onChange={handleDescriptionChange}
          placeholder="Add a description: what Claude should do, and how you'll know it's done."
          className="min-h-[10lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content placeholder:text-passive"
        />
      </div>
    </div>
  );
}
