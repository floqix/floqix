import { useState } from 'react';
import { TaskEditor } from '@/components/task-editor/TaskEditor';
import { TaskText } from '@/components/task-editor/lib/taskText';
import type { Project, Task } from '@/lib/bridge';
import { SavedNote } from './components/SavedNote';

// A task's page (task), which opens in the Tasks page's place, in the chat's: the task in
// the editor every task's page is drawn with (TaskEditor), headed "Task". What you type or
// pick goes to onChange, with nothing to save, as Linear's and Notion's pages keep theirs:
// a project as you pick it, from projects, and the name and description once you stop
// typing for a moment, as you leave the field, and as the page closes (see TaskText), so
// that a key draws only this page. Once it has handed on a change, it says so (SavedNote).
// It opens with the cursor at the end of the description, or, for a task with no name, as
// New task created them before it asked for one, in the name. A name you empty comes
// back. Tasks, over the page, goes back to the Tasks page (onBack). The page is made
// afresh for each task (see CentrePanel).
interface TaskPageProps {
  task: Task;
  projects: Project[];
  onChange: (changes: Partial<Omit<Task, 'id'>>) => void;
  onBack: () => void;
}

export function TaskPage({ task, projects, onChange, onBack }: TaskPageProps) {
  const [saved, setSaved] = useState(false);
  const text = TaskText.useTaskText(task, handleChange, { keepsName: true });

  function handleChange(changes: Partial<Omit<Task, 'id'>>) {
    onChange(changes);
    setSaved(true);
  }

  function handleProjectChange(projectId: number | null) {
    handleChange({ projectId });
  }

  return (
    <TaskEditor
      label="Task"
      text={text}
      projects={projects}
      projectId={task.projectId}
      cursorIn={task.name ? 'description' : 'name'}
      note={<SavedNote saved={saved} />}
      onProjectChange={handleProjectChange}
      onBack={onBack}
    />
  );
}
