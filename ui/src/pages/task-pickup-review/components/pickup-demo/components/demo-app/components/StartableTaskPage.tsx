import { useState } from 'react';
import { Check, Message, Play } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TaskEditor } from '@/components/task-editor/TaskEditor';
import { TaskText } from '@/components/task-editor/lib/taskText';
import type { Task } from '@/lib/bridge';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';

// A task's page (task) in the option with Start: the app's (see TaskPage), with a button at
// its top right, after Saved: Start, in the page's near-black, which has Claude start on the
// task in a new session, and once it has one, Open session, in light grey, which opens its
// chat.
interface StartableTaskPageProps {
  demo: DemoTasks;
  task: Task;
}

export function StartableTaskPage({ demo, task }: StartableTaskPageProps) {
  const [saved, setSaved] = useState(false);
  const text = TaskText.useTaskText(task, handleChange, { keepsName: true });
  const session = demo.sessionOf(task.id);

  function handleChange(changes: Partial<Omit<Task, 'id'>>) {
    demo.changeTasks([task.id], changes);
    setSaved(true);
  }

  function handleProjectChange(projectId: number | null) {
    handleChange({ projectId });
  }

  function handleStart() {
    demo.start([task.id]);
  }

  function handleOpenSession() {
    if (session) demo.showSession(session.id);
  }

  return (
    <TaskEditor
      label="Task"
      text={text}
      projects={demo.projects()}
      projectId={task.projectId}
      cursorIn="description"
      note={
        <span className="flex items-center gap-3">
          {saved && (
            <span role="status" className="flex items-center gap-1.5 text-small text-muted-foreground">
              <Check size={14} aria-hidden="true" className="shrink-0 text-success" />
              Saved
            </span>
          )}
          {session ? (
            <button type="button" onClick={handleOpenSession} className={PageButtons.SECONDARY_SM}>
              <Message size={14} aria-hidden="true" />
              Open session
            </button>
          ) : (
            <button type="button" title="Sets it to To do, and Claude starts on it in a new session" onClick={handleStart} className={PageButtons.PRIMARY_SM}>
              <Play size={16} aria-hidden="true" className="-mx-px" />
              Start
            </button>
          )}
        </span>
      }
      onProjectChange={handleProjectChange}
      onBack={demo.showTasks}
    />
  );
}
