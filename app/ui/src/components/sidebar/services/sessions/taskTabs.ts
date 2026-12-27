// The tabs that Claude works on tasks in, one for each task it has started on.
import type { Tab, Task } from '@/lib/bridge';
import type { ItemFactory } from './itemFactory';
import { ItemName } from './itemName';

export class TaskTabs {
  // The tabs, for Claude to start on each of tasks now (taskStartedAt): in the tab it has
  // in its project, or in a new one from items after the others, named after the task (see
  // the top of sessions.ts). A tab that a task has in another project, from before you put
  // the task in this one, stays there, no longer on the task.
  static withStarted(tabs: Tab[], tasks: Task[], items: ItemFactory): Tab[] {
    const taskStartedAt = Date.now();
    let all = tabs;
    for (const task of tasks) {
      const had = all.find((tab) => tab.taskId === task.id);
      if (had && had.projectId === task.projectId) {
        all = all.map((each) => (each === had ? { ...each, taskStartedAt } : each));
        continue;
      }
      const tab = items.newTab(task.projectId);
      const title = ItemName.from(task.name) || ItemName.from(task.description) || tab.title;
      all = [
        ...all.map((each) => (each === had ? { ...each, taskId: undefined } : each)),
        { ...tab, title, renamed: true, taskId: task.id, taskStartedAt },
      ];
    }
    return all;
  }
}
