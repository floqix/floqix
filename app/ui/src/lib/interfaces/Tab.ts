import type { WaitInLine } from './WaitInLine.ts';

// A tab in the sidebar, each with its own chat, in the project with the ID projectId or
// in none (null). renamed once you've named it yourself; unseen from when Claude is done
// in it while you're out of its chat until you open it; failed while its latest answer is
// an error; working while Claude works on a message you sent at lastMessageAt, or on the
// messages queued after it; asking while Claude waits on you to allow or deny something
// before it goes on (see PermissionRequest); waiting while its session waits its turn to
// run, as its project runs as many as it may already (see WaitInLine); answeredAt when the
// answer it was last done with came (Date.now() times). A fork's tab, when the fork has a
// git worktree of its own (see MadeWorktree), has folder, the folder its chat works in
// there, rather than its project's, and formerFolders, the folders its conversation worked
// in before it was forked into folder. A tab made before its project's folder changed has
// projectFolder, the folder the project had then, which its session keeps working in, as its
// conversation is there (see Sessions.saveProjectSettings). A session started on a task has the task's ID
// (taskId), and when Claude was last set to start on it there (taskStartedAt, a Date.now()
// time), as the task was set to To do, which its row in the sidebar lights up for. See
// Sessions.
export interface Tab {
  id: number;
  title: string;
  projectId: number | null;
  renamed?: boolean;
  unseen?: boolean;
  failed?: boolean;
  working?: boolean;
  asking?: boolean;
  waiting?: WaitInLine;
  lastMessageAt?: number;
  answeredAt?: number;
  folder?: string;
  formerFolders?: string[];
  projectFolder?: string;
  taskId?: number;
  taskStartedAt?: number;
}
