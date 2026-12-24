import type { FormEvent } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TaskEditor } from '@/components/task-editor/TaskEditor';
import { TaskText } from '@/components/task-editor/lib/taskText';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';

// The page New task opens in the option with Start: the app's (see NewTaskPage), with
// Create and start before Create task, in light grey, which also has Claude start on the
// task at once. Both go back to the Tasks page, and ask for a name when there's none.
interface StartableNewTaskPageProps {
  demo: DemoTasks;
}

export function StartableNewTaskPage({ demo }: StartableNewTaskPageProps) {
  const draft = demo.draft();
  const text = TaskText.useTaskText(draft, demo.writeDraft);

  function handleProjectChange(projectId: number | null) {
    demo.writeDraft({ projectId });
  }

  // What's typed is handed on first, as NewTaskPage does.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    text.save();
    const { nativeEvent } = event;
    const starts = nativeEvent instanceof SubmitEvent && nativeEvent.submitter?.getAttribute('name') === 'start';
    if (starts) demo.createAndStartDraft();
    else demo.createDraft();
  }

  function handleCancel() {
    text.save();
    demo.discardDraft();
  }

  return (
    <form onSubmit={handleSubmit} className="h-full">
      <TaskEditor
        label="New task"
        text={text}
        projects={demo.projects()}
        projectId={draft.projectId}
        cursorIn="name"
        foot={
          <>
            <button type="button" onClick={handleCancel} className={PageButtons.SECONDARY_SM}>
              Cancel
            </button>
            <button type="submit" name="start" className={PageButtons.SECONDARY_SM}>
              Create and start
            </button>
            <button type="submit" className={PageButtons.PRIMARY_SM}>
              Create task
            </button>
          </>
        }
        onProjectChange={handleProjectChange}
        onBack={demo.showTasks}
      />
    </form>
  );
}
