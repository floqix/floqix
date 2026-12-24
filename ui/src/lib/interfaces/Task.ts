// A task you write down for Claude, as you'd write a ticket for a teammate, which the
// Tasks page lists, a row to each (see Sessions): its name, what Claude is to do
// (description), and the project it's for, by its number (projectId), or null for none,
// which leaves it for a session under Sessions; where it stands (status); how much it
// matters (priority); and when it was made (createdAt, a Date.now() time). Its key, such
// as T-12, comes from its number.
//
// Its status is none until it's given one; to do (todo); in progress (doing); blocked,
// when the work can't go on; input, when it needs you to answer or decide something;
// review, when the work is finished and waits for you to look it over; or done. Claude
// doesn't work on tasks yet: a task is only written down, and its status set by hand.
export interface Task {
  id: number;
  name: string;
  description: string;
  projectId: number | null;
  status: 'none' | 'todo' | 'doing' | 'blocked' | 'input' | 'review' | 'done';
  priority: 'urgent' | 'high' | 'medium' | 'low' | 'none';
  createdAt: number;
}
