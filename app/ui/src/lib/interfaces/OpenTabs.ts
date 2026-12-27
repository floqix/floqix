import type { OpenItems } from './OpenItems.ts';
import type { UpcomingIds } from './UpcomingIds.ts';

// The tabs, projects, hosts and tasks as Sessions keeps them, with the ID of the tab
// selected, the task you're writing and which projects' sessions you've let read those in
// another (see OpenItems), and the IDs the next new tab, project, host and task get (see
// UpcomingIds).
export interface OpenTabs extends OpenItems, UpcomingIds {}
