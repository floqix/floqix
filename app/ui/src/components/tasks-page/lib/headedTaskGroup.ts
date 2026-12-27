import type { Project } from '../../../lib/bridge.ts';
import { TaskGroup } from './taskGroup.ts';

// A group of the Tasks page's rows under a heading of its own (see GroupHeadingRow): the
// tasks at a status (StatusGroup), or in a project (ProjectGroup).
export abstract class HeadedTaskGroup extends TaskGroup {
  // What its heading says, of projects, the sidebar's.
  abstract label(projects: Project[]): string;
}
