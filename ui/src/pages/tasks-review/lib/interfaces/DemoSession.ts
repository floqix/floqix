// A session in the demos: its title, whether it's in the project, pantry, or in none
// (inProject), and the task it works on (taskId), if any. What you asked in it (message)
// is the task's ticket when it works on one. Claude's answer (reply) is there once it has
// come; until then, Claude works in it (working). It's unread while an answer you haven't
// opened waits in it.
export interface DemoSession {
  id: number;
  title: string;
  inProject: boolean;
  taskId?: number;
  message?: string;
  reply?: string;
  working: boolean;
  unread: boolean;
}
