// A width in px for each column of the Tasks page's table (see SortColumn in taskRows.ts):
// the task's ID, its name, its project, its status, its priority and its session.
export interface TaskColumnWidths {
  id: number;
  name: number;
  project: number;
  status: number;
  priority: number;
  session: number;
}
