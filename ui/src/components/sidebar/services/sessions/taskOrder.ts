import type { Task } from '../../../../lib/bridge.ts';

// The order you keep your tasks in, by dragging their rows on the Tasks page. The page may
// show only some of the tasks, such as those its search finds, or those under one of its
// headings, so a task moves among all of them, and the others, shown or not, keep their
// order. Its tests run it in Node, which finds our files by their paths, with .ts.
export class TaskOrder {
  // The tasks (tasks), with the one whose ID is id moved to the position of the one whose
  // ID is overId: right after it when the task moves down the list, and right before it
  // when it moves up, as the page's rows make room for it. When nothing moves, as when one
  // of the two is gone, they're the same list, so the tasks aren't saved again when nothing
  // has changed.
  static withMoved(tasks: Task[], id: number, overId: number): Task[] {
    const from = tasks.findIndex((task) => task.id === id);
    const to = tasks.findIndex((task) => task.id === overId);
    if (from === -1 || to === -1 || from === to) return tasks;
    return tasks.toSpliced(from, 1).toSpliced(to, 0, tasks[from]);
  }
}
