// An image you added to a task (see images in Task), as the app keeps it: its file's name,
// its size in bytes, and the path of the app's own copy of it (see TaskImageFiles in
// src/components/task-editor/lib/).
export interface TaskImage {
  name: string;
  size: number;
  path: string;
}
