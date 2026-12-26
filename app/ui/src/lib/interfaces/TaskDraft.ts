import type { TaskImage } from './TaskImage.ts';

// A task you're writing on the page New task opens, which isn't one yet: it becomes one
// once you press Create task there (see Sessions). It has what you write there: the name,
// what Claude is to do (description), the images you added, if any (images), and the
// project it's for, by its ID (projectId), or null for none. The name and the description
// are empty until you've written them, and the project is the one you last picked there, or
// null until you've picked one.
export interface TaskDraft {
  name: string;
  description: string;
  images?: TaskImage[];
  projectId: number | null;
}
