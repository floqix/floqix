import { useState } from 'react';
import { Message, Play } from '@mynaui/icons-react';
import { DeletedSessionNote } from '@/components/DeletedSessionNote';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SavedNote } from '@/components/SavedNote';
import { TaskEditor } from '@/components/task-editor/TaskEditor';
import { TaskImages } from '@/components/task-editor/lib/taskImages';
import { TaskText } from '@/components/task-editor/lib/taskText';
import type { Project, Tab, Task } from '@/lib/bridge';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { TaskFields } from '@/lib/task-fields/taskFields';
import { ToDoNote } from '@/lib/toDoNote';
import { ByClaudeNote } from './components/ByClaudeNote';

// A task's page (task), which opens in the Tasks page's place, in the chat's: the task in
// the editor every task's page is drawn with (TaskEditor), headed "Task", and for one that
// Claude created, or changed what it says, in which session (ByClaudeNote), whose chat it
// opens if you haven't deleted it since (author), as Open session does the other's, below.
// What you type or pick goes to onChange, with nothing to save: a project as you pick it,
// from projects, and the name and description once you stop typing for a moment, as you
// leave the field, and as the page closes (see TaskText), so that a key draws only this
// page. Once it has handed on a change, it says so (SavedNote), and goes on saying it while the
// page is open, so that it doesn't come and go as you type.
// It opens with the cursor at the end of the description, or, for a task with no name, as
// New task created them before it asked for one, in the name. A name you empty comes
// back. Tasks, over the page, goes back to the Tasks page (onBack). The page is made
// afresh for each task (see CentrePanel).
//
// Across from Tasks is Start, while the task has no status, as in its row on the Tasks page
// (see StatusCell), which sets it to To do, so Claude starts on it. Once the task has a
// status, Open session takes its place, and the focus with it, which opens the chat of the
// session that works on the task (session), if one does, through onOpenSession, with the
// session's ID. Once you've deleted that session, the page says so there
// (DeletedSessionNote).
//
// The page says what the task's project gives Claude only when it opens on a task that
// Claude hasn't started on (see TaskEditor). It goes on saying so once you press Start, so
// that nothing moves under what you're reading.
//
// Its look: the editor, with the button at a page's size, 12px after Saved: Start in
// near-black, as the page's one main action, and Open session in light grey.
interface TaskPageProps {
  task: Task;
  session?: Tab;
  author?: Tab;
  projects: Project[];
  onChange: (changes: Partial<TaskContents>) => void;
  onOpenSession: (id: number) => void;
  onBack: () => void;
}

export function TaskPage({ task, session, author, projects, onChange, onOpenSession, onBack }: TaskPageProps) {
  const [saved, setSaved] = useState(false);
  const [started] = useState(task.status !== 'none');
  const claudesPart = TaskFields.claudesPart(task);
  const text = TaskText.useTaskText(task, handleChange, { keepsName: true });
  const images = TaskImages.useTaskImages((added) => handleChange({ images: added }), task.images);

  function handleChange(changes: Partial<TaskContents>) {
    onChange(changes);
    setSaved(true);
  }

  function handleProjectChange(projectId?: number) {
    handleChange({ projectId });
  }

  // What's typed is handed on first, and images on their way are waited for, so Claude is
  // asked with all of it.
  function handleStart() {
    images.whenAdded(() => {
      text.leave();
      onChange({ status: 'todo' });
    });
  }

  function handleOpenSession() {
    if (session) onOpenSession(session.id);
  }

  return (
    <TaskEditor
      label={
        <>
          Task
          {claudesPart && <ByClaudeNote did={claudesPart.did} author={claudesPart.author} session={author} onOpenSession={onOpenSession} />}
        </>
      }
      text={text}
      images={images}
      projects={projects}
      projectId={task.projectId}
      startsInDescription={Boolean(task.name)}
      started={started}
      note={
        <div className="flex items-center gap-3">
          <SavedNote saved={saved} />
          {task.status === 'none' ? (
            <button type="button" title={ToDoNote.startTooltip(ToDoNote.of(task, session))} onClick={handleStart} className={PageButtons.PRIMARY_SM}>
              <Play size={16} aria-hidden="true" className="-mx-px" />
              Start
            </button>
          ) : session ? (
            <button type="button" onClick={handleOpenSession} className={PageButtons.SECONDARY_SM}>
              <Message size={14} aria-hidden="true" />
              Open session
            </button>
          ) : (
            task.sessionDeleted && <DeletedSessionNote />
          )}
        </div>
      }
      onProjectChange={handleProjectChange}
      onBack={onBack}
    />
  );
}
