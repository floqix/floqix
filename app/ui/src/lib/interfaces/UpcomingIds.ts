// The IDs the next new tab, project, host and task get (nextId, nextProjectId, nextHostId,
// nextTaskId), as Sessions keeps them in OpenTabs and ItemFactory gives them out.
export interface UpcomingIds {
  nextId: number;
  nextProjectId: number;
  nextHostId: number;
  nextTaskId: number;
}
