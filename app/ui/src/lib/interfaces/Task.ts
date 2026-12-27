import type { TaskAuthor } from './TaskAuthor.ts';
import type { TaskImage } from './TaskImage.ts';

// A task you write down for Claude, as you'd write a ticket for a teammate, which the
// Tasks page lists, a row to each (see Sessions): its name, what Claude is to do
// (description), the images you added to it, for Claude to see (images, left out when it
// never had any), and the project it's for, by its ID (projectId), or null for none, which
// leaves it for a session under Sessions; where it stands (status); how much it matters
// (priority); and when it was created (createdAt, a Date.now() time). createdBy is the
// session whose Claude created it, when it wasn't you, and changedBy the one whose Claude
// last changed the name or the description of one you created (see CreateTaskTool and
// UpdateTaskTool in src/lib/app-mcp-server/). The ID it shows, such as T-12, comes from its
// id.
//
// Its status is none until it's given one; to do (todo), which has Claude pick it up in a
// session of its own (see taskId in Tab); in progress (doing); blocked, when the work can't
// go on; input, when it needs you to answer or decide something; review, when the work is
// finished and waits for you to look it over; or done. You set it on the Tasks page, Claude
// sets it as it works (see SetTaskStatusTool in src/lib/app-mcp-server/), and the app moves
// it on as the session does (see TaskProgress in src/components/sidebar/services/sessions/). sessionDeleted
// is true once you've deleted the session that worked on it, which leaves the status as it
// was, until Claude starts on it in another (see DeletedSessions, in the same folder). Its
// priority is urgent, high, medium, low or none.
//
// A task is saved, and sent between the page and the main process, as plain data, so its
// status and its priority are kept as that text, and what reads one turns it into its class
// (see TaskStatuses in src/lib/task-status/ and TaskPriorities in src/lib/task-priority/).
export interface Task {
  id: number;
  name: string;
  description: string;
  images?: TaskImage[];
  projectId: number | null;
  status: string;
  priority: string;
  createdAt: number;
  createdBy?: TaskAuthor;
  changedBy?: TaskAuthor;
  sessionDeleted?: boolean;
}
