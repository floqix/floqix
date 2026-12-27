import type { SavedPaste, TaskImageBytes } from '../bridge.ts';

// Files on disk, which the page itself can't see: where a file the page was handed is,
// such as one dropped on it or picked in a file dialog, and saving and opening files.
export interface FilesBridge {
  // The file's path, or '' for a file that isn't on disk, such as an image pasted from
  // the clipboard.
  pathOf(file: File): string;
  // Saves an image pasted into the text box to disk (see TextBox.main.ts).
  savePasted(file: File): Promise<SavedPaste>;
  // Keeps a copy of an image you add to a task in the app's data folder (see
  // TaskEditor.main.ts).
  saveTaskImage(file: File): Promise<SavedPaste>;
  // The bytes of an image kept that way, by its path, or none when it's gone, or for any
  // other file (see TaskImageBytes).
  readTaskImage(path: string): Promise<TaskImageBytes>;
  // Opens the file or folder that a link in one of Claude's replies points to, from
  // folder, the folder Claude works in, left out for a chat in no project (see
  // ReplyMarkdown.main.ts).
  open(link: string, folder?: string): Promise<void>;
}
