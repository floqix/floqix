import { useId, type ChangeEvent } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Project } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { ProjectSelect } from './components/ProjectSelect';
import type { TaskText } from './lib/taskText';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// What a task is written in, in the chat's place, which a task's page (TaskPage) is drawn
// with: what the page is (label), "Task", in small grey, then the task's name as the
// page's heading, typed straight into, the project it's for under it (ProjectSelect: the
// one of projects whose ID is projectId, or none for null), and under a line its
// description, which grows as you write. The name and the description are kept as text
// says (see TaskText), and the project goes to onProjectChange as you pick it. With
// focusName, it opens with the cursor in the name. Tasks, over it, goes back to the Tasks
// page (onBack).
//
// Its look: Tasks is a quiet button with a chevron before it, in a 40px bar across the
// top, 8px in. Under it, the page scrolls on its own, with a thin scrollbar, in the
// panel's column (centre-column), which stays put as the panels beside it change (see
// ColumnArea.ref), 40px in at the sides, 32px from the bar and 48px from its foot. The
// name is in the pages' 21px semibold heading, with "Task name" in light grey while it's
// empty, 6px under the label; Project, in 13px grey, sits 12px before its 28px button; and
// the description is in the 14px body text, ten lines tall at least, with its placeholder
// in light grey. They're 20px apart, with a hairline between the project and the
// description. The fields have no box, so the page reads as the task itself; text is
// selected in the light selection blue, as a renamed session's name is.
interface TaskEditorProps {
  label: string;
  text: TaskText;
  projects: Project[];
  projectId: number | null;
  focusName: boolean;
  onProjectChange: (projectId: number | null) => void;
  onBack: () => void;
}

export function TaskEditor({ label, text, projects, projectId, focusName, onProjectChange, onBack }: TaskEditorProps) {
  const projectFieldId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    text.type({ name: event.target.value });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    text.type({ description: event.target.value });
  }

  // Leaving a field hands on what was typed in it at once, before whatever took the focus
  // goes on, such as a click on another row of the sidebar.
  function handleBlur() {
    text.save();
  }

  function handleBack() {
    onBack();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center px-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Tasks
        </button>
      </div>
      <div
        ref={ColumnArea.ref}
        className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="centre-column flex flex-col px-6 pt-8 pb-12">
          <div className="flex flex-col gap-5 px-4">
            <div className="flex flex-col gap-1.5">
              <p className="text-small font-medium text-muted-foreground">{label}</p>
              <input
                autoFocus={focusName}
                aria-label="Name"
                value={text.name()}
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
              <ProjectSelect id={projectFieldId} projects={projects} projectId={projectId} onChange={onProjectChange} />
            </div>
            <div className="h-px bg-divider" />
            <textarea
              aria-label="Description"
              value={text.description()}
              onChange={handleDescriptionChange}
              onBlur={handleBlur}
              placeholder="Add a description: what Claude should do, and how you'll know it's done."
              className="min-h-[10lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content selection:bg-selection selection:text-foreground placeholder:text-passive"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
