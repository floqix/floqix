// Something the app gives an ID of its own, a number, such as a task, a tab or a project.
// Code that reads only the ID, such as what writes a task's ID as T-12, takes this rather
// than the whole thing.
export interface Numbered {
  id: number;
}
