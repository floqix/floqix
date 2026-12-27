// The bytes of an image you added to a task, as the app keeps it (see TaskImageFiles in
// src/components/task-editor/lib/), or none when it's gone, or for any other file.
export interface TaskImageBytes {
  bytes?: Uint8Array;
}
