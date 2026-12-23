import { useId, type ChangeEvent } from 'react';
import type { Project, Task } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { ProjectSelect } from './components/ProjectSelect';
import { TaskDraft } from './lib/taskDraft';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// A task's page (task), which opens in the chat's place, as the Skills and Settings pages
// open there: "Task" in small grey, then the task's name as the page's heading, typed
// straight into, the project it's for under it (ProjectSelect, from projects), and under
// a line its description, which grows as you write. What you type or pick goes to
// onChange, with nothing to save, as Linear's and Notion's pages keep theirs: a project
// as you pick it, and the name and description once you stop typing for a moment, as you
// leave the field, and as the page closes (see TaskDraft), so that a key draws only this
// page. A task with no name yet, as one the sidebar's + has just made, opens with the
// cursor in its name. The page is made afresh for each task (see CentrePanel).
//
// Its look: the page scrolls on its own, with a thin scrollbar, in the panel's column
// (centre-column), which stays put as the panels beside it change (see ColumnArea.ref),
// 40px in at the sides and 32px from the top, as the Settings page's heading is. The name
// is in the pages' 21px semibold heading, with "Task name" in light grey while it's
// empty, 6px under "Task"; Project, in 13px grey, sits 12px before its 28px button; and
// the description is in the 14px body text, ten lines tall at least, with its placeholder
// in light grey. They're 20px apart, with a hairline between the project and the
// description. The fields have no box, so the page reads as the task itself; text is
// selected in the light selection blue, as a renamed session's name is.
interface TaskPageProps {
  task: Task;
  projects: Project[];
  onChange: (changes: Partial<Omit<Task, 'id'>>) => void;
}

export function TaskPage({ task, projects, onChange }: TaskPageProps) {
  const projectFieldId = useId();
  const draft = TaskDraft.useTaskDraft(task, onChange);

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    draft.type({ name: event.target.value });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    draft.type({ description: event.target.value });
  }

  // Leaving a field hands on what was typed in it at once, before whatever took the focus
  // goes on, such as a click on another row of the sidebar.
  function handleBlur() {
    draft.save();
  }

  function handleProjectChange(projectId: number | null) {
    onChange({ projectId });
  }

  return (
    <div
      ref={ColumnArea.ref}
      className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col px-6 pt-8 pb-12">
        <div className="flex flex-col gap-5 px-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-small font-medium text-muted-foreground">Task</p>
            <input
              autoFocus={!task.name}
              aria-label="Name"
              value={draft.name()}
              onChange={handleNameChange}
              onBlur={handleBlur}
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
            <ProjectSelect id={projectFieldId} projects={projects} projectId={task.projectId} onChange={handleProjectChange} />
          </div>
          <div className="h-px bg-divider" />
          <textarea
            aria-label="Description"
            value={draft.description()}
            onChange={handleDescriptionChange}
            onBlur={handleBlur}
            placeholder="Add a description: what Claude should do, and how you'll know it's done."
            className="min-h-[10lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content selection:bg-selection selection:text-foreground placeholder:text-passive"
          />
        </div>
      </div>
    </div>
  );
}
