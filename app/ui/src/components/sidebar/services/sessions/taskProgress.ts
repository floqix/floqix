import type { Tab, Task } from '../../../../lib/bridge.ts';
import { BlockedStatus } from '../../../../lib/task-status/blockedStatus.ts';
import { InProgressStatus } from '../../../../lib/task-status/inProgressStatus.ts';
import { NoStatus } from '../../../../lib/task-status/noStatus.ts';
import { ReviewStatus } from '../../../../lib/task-status/reviewStatus.ts';
import type { TaskStatus } from '../../../../lib/task-status/taskStatus.ts';
import { ToDoStatus } from '../../../../lib/task-status/toDoStatus.ts';
import { UserInputStatus } from '../../../../lib/task-status/userInputStatus.ts';

// What happens in a session that can move the status of the task it works on (see
// TaskProgress): Claude is asked to pick the task up (picked-up), or you stop the session
// while it waits its turn to be asked (stopped-waiting; see ConcurrencyLimit); you send it a
// message, or one goes again once Claude is signed in on its host (message); it's at work,
// as once you've answered what it asked, or as it goes on by itself (working); it waits on
// you to allow something or to answer its questions (asking); it's done, and waits for you
// (done); or its work ended in an error (failed). Deleting the session isn't one, as it
// leaves the status as it was (see DeletedSessions).
export type TaskEvent = 'picked-up' | 'stopped-waiting' | 'message' | 'working' | 'asking' | 'done' | 'failed';

// How a task's status follows the session that works on it, so the Tasks page tells you
// whether Claude works on the task or waits on you. Claude sets the status itself, with its
// set_task_status tool (see SetTaskStatusTool in src/lib/app-mcp-server/), as only it knows
// whether the task is finished or what keeps it from going on. But it can't while it waits
// on your answer, nor once an error has ended its turn, and it may end a turn without
// setting it. So the app moves the status on these events, and leaves the ones that say
// more: a task that Claude set to Review stays there once its turn ends. Its tests run it in
// Node, which finds our files by their paths, with .ts.
export class TaskProgress {
  // What each event moves a task's status to, from the status it's at, each move as the two.
  // It leaves any other as it is: a task leaves To do only as Claude picks it up, or as you
  // stop the session that would have; and none but Claude or you move one off No status or
  // Done.
  private static readonly MOVES = new Map<TaskEvent, [from: TaskStatus, to: TaskStatus][]>([
    ['picked-up', [[new ToDoStatus(), new InProgressStatus()]]],
    ['stopped-waiting', [[new ToDoStatus(), new NoStatus()]]],
    [
      'message',
      [
        [new BlockedStatus(), new InProgressStatus()],
        [new UserInputStatus(), new InProgressStatus()],
        [new ReviewStatus(), new InProgressStatus()],
      ],
    ],
    ['working', [[new UserInputStatus(), new InProgressStatus()]]],
    ['asking', [[new InProgressStatus(), new UserInputStatus()]]],
    ['done', [[new InProgressStatus(), new UserInputStatus()]]],
    [
      'failed',
      [
        [new InProgressStatus(), new BlockedStatus()],
        [new UserInputStatus(), new BlockedStatus()],
      ],
    ],
  ]);

  // The tasks (tasks), once event has happened in each of the sessions in tabs, with those
  // the sessions work on moved to the status that leaves them at. When none moves, they're
  // the same list, so the tasks aren't saved again when nothing has changed.
  static after(event: TaskEvent, tabs: Tab[], tasks: Task[]): Task[] {
    const workedOn = new Set(tabs.map((tab) => tab.taskId));
    const moved = tasks.map((task) => {
      const move = workedOn.has(task.id) ? TaskProgress.MOVES.get(event)?.find(([from]) => from.text === task.status) : undefined;
      return move ? { ...task, status: move[1].text } : task;
    });
    return moved.some((task, index) => task !== tasks[index]) ? moved : tasks;
  }
}
