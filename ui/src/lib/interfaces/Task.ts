// A task you write down for Claude, as you'd write a ticket for a teammate, which the
// Tasks page lists, a row to each (see Sessions): its name, what Claude is to do
// (description), and the project it's for, by its ID (projectId), or null for none, which
// leaves it for a session under Sessions; where it stands (status), to do, in progress or
// done, set by hand until Claude works on tasks; how much it matters (priority); and when
// it was made (createdAt, a Date.now() time). The ID it shows, such as T-12, comes from
// its id. Claude doesn't work on tasks yet: a task is only written down.
export interface Task {
  id: number;
  name: string;
  description: string;
  projectId: number | null;
  status: 'todo' | 'doing' | 'done';
  priority: 'urgent' | 'high' | 'medium' | 'low' | 'none';
  createdAt: number;
}
