import type { Tab, Task } from '../../../../../lib/bridge.ts';
import { AskingEvent } from './askingEvent.ts';
import { DoneEvent } from './doneEvent.ts';
import { FailedEvent } from './failedEvent.ts';
import { MessageSentEvent } from './messageSentEvent.ts';
import { PickedUpEvent } from './pickedUpEvent.ts';
import { StoppedWaitingEvent } from './stoppedWaitingEvent.ts';
import type { TaskEvent } from './taskEvent.ts';
import { WorkingAgainEvent } from './workingAgainEvent.ts';
import { WorkingEvent } from './workingEvent.ts';

// How a task's status follows the session that works on it, so the Tasks page tells you
// whether Claude works on the task or waits on you. Claude sets the status itself, with its
// set_task_status tool (see SetTaskStatusTool in src/lib/app-mcp-server/), as only it knows
// whether the task is finished or what keeps it from going on. But it can't while it waits
// on your answer, nor once an error has ended its turn, and it may end a turn without
// setting it. So the app moves the status on these events (see TaskEvent), and leaves the
// ones that say more: a task that Claude set to Review stays there once its turn ends. A task
// leaves To do only as Claude picks it up, or as you stop the session that would have; and
// none but Claude or you move one off No status or Done. Its tests run it in Node, which
// finds our files by their paths, with .ts.
export class TaskProgress {
  // What happens in a session: Claude is asked to pick the task up; you stop the session
  // while it waits its turn to be asked (see ConcurrencyManager); you send it a message, or
  // one goes again once Claude is signed in on its host; it's at work, as once you've
  // answered what it asked, or as it goes on by itself, or at work again after an error had
  // stopped it; it waits on you to allow something or to answer its questions; it's done,
  // and waits for you; or its work ended in an error.
  static readonly PICKED_UP: TaskEvent = new PickedUpEvent();
  static readonly STOPPED_WAITING: TaskEvent = new StoppedWaitingEvent();
  static readonly MESSAGE_SENT: TaskEvent = new MessageSentEvent();
  static readonly WORKING: TaskEvent = new WorkingEvent();
  static readonly WORKING_AGAIN: TaskEvent = new WorkingAgainEvent();
  static readonly ASKING: TaskEvent = new AskingEvent();
  static readonly DONE: TaskEvent = new DoneEvent();
  static readonly FAILED: TaskEvent = new FailedEvent();

  // The tasks (tasks), once event has happened in each of the sessions in tabs, with those
  // the sessions work on moved to the status that leaves them at. When none moves, they're
  // the same list, so the tasks aren't saved again when nothing has changed.
  static after(event: TaskEvent, tabs: Tab[], tasks: Task[]): Task[] {
    const workedOn = new Set(tabs.map((tab) => tab.taskId));
    const moved = tasks.map((task) => {
      const status = workedOn.has(task.id) ? event.statusAfter(task.status) : undefined;
      return status ? { ...task, status } : task;
    });
    return moved.some((task, index) => task !== tasks[index]) ? moved : tasks;
  }
}
