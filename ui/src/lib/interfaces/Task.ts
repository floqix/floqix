// A task you write down for Claude, as you'd write a ticket for a teammate, under the
// sidebar's Tasks heading (see Sessions): its name, what Claude is to do (description),
// and the project it's for, by its number (projectId), or null for none, which leaves it
// for a session under Sessions. Claude doesn't work on tasks yet: a task is only written
// down.
export interface Task {
  id: number;
  name: string;
  description: string;
  projectId: number | null;
}
