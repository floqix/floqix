import type { ClaudeTaskDraft } from './ClaudeTaskDraft.ts';
import type { TaskImage } from './TaskImage.ts';

// A task you're writing on the page New task opens, which isn't one yet: it becomes one
// once you press Create task there (see Sessions). It has what a task Claude writes has
// (see ClaudeTaskDraft), and the images you added, if any (images). The name and the
// description are empty until you've written them, and the project is the one you last
// picked there, or null until you've picked one.
export interface TaskDraft extends ClaudeTaskDraft {
  images?: TaskImage[];
}
