import type { FormEvent, KeyboardEvent } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TaskEditor } from '@/components/task-editor/TaskEditor';
import { TaskImages } from '@/components/task-editor/lib/taskImages';
import { TaskText } from '@/components/task-editor/lib/taskText';
import type { Project, TaskDraft } from '@/lib/bridge';

// The page New task opens in the Tasks page's place, in the chat's, to write a task on, as
// the user picked from a design review: laid out as a task's page is (TaskEditor), headed
// "New task", and ending in Cancel, Create and start, and Create task. What you write
// (draft) is no task yet: it goes to onChange as a task's page hands on what you type (see
// TaskText), and is there when you come back, however you leave, such as with Tasks, over
// the page (onBack), with the cursor at the end of the description, or of the name until
// there is one.
// Create task, or Ctrl+Enter or Cmd+Enter anywhere on the page, creates the task
// (onCreate), once it has a name, which the editor asks for. So does Create and start, which
// has Claude start on the task at once too (onCreateAndStart). Cancel discards what you
// wrote (onCancel). They all go back to the Tasks page.
//
// Its look: the editor, with the three buttons at a page's size in its foot, Create task the
// near-black one.
interface NewTaskPageProps {
  draft: TaskDraft;
  projects: Project[];
  onChange: (changes: Partial<TaskDraft>) => void;
  onCreate: () => void;
  onCreateAndStart: () => void;
  onCancel: () => void;
  onBack: () => void;
}

export function NewTaskPage({ draft, projects, onChange, onCreate, onCreateAndStart, onCancel, onBack }: NewTaskPageProps) {
  const text = TaskText.useTaskText(draft, onChange);
  const images = TaskImages.useTaskImages((added) => onChange({ images: added }), draft.images);

  function handleProjectChange(projectId?: number) {
    onChange({ projectId: projectId ?? null });
  }

  // Ctrl+Enter or Cmd+Enter comes here before it gets to what has the focus: the project's
  // button, which has it once you've picked a project, opens its menu on Enter, whatever is
  // held with it. The menu, once open, is drawn outside the form, and keeps its keys.
  function handleKeyDownCapture(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
    if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.requestSubmit();
  }

  // What's typed is handed on first, here and in Cancel, so that none of it is left to be
  // handed on as the page closes, which would bring back the draft that has just gone. The
  // keys submit the form with no button, and so only create the task. Images on their way are
  // waited for, so the task is created with all of them.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { nativeEvent } = event;
    const starts = nativeEvent instanceof SubmitEvent && nativeEvent.submitter?.getAttribute('name') === 'start';
    images.whenAdded(() => {
      text.save();
      if (starts) onCreateAndStart();
      else onCreate();
    });
  }

  function handleCancel() {
    images.discard();
    text.save();
    onCancel();
  }

  return (
    <form onSubmit={handleSubmit} onKeyDownCapture={handleKeyDownCapture} className="h-full">
      <TaskEditor
        label="New task"
        text={text}
        images={images}
        projects={projects}
        projectId={draft.projectId ?? undefined}
        startsInDescription={Boolean(draft.description)}
        foot={
          <>
            <button type="button" onClick={handleCancel} className={PageButtons.SECONDARY_SM}>
              Cancel
            </button>
            <button
              type="submit"
              name="start"
              title="Creates it at To do, and Claude starts on it in a new session"
              className={PageButtons.SECONDARY_SM}
            >
              Create and start
            </button>
            <button type="submit" title="Create task (Ctrl+Enter)" className={PageButtons.PRIMARY_SM}>
              Create task
            </button>
          </>
        }
        onProjectChange={handleProjectChange}
        onBack={onBack}
      />
    </form>
  );
}
