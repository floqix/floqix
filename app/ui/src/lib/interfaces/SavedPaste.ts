// An image pasted into the text box, saved to disk: where it was saved (path) and its
// file's name (name), or what went wrong (error), and then neither of those.
export interface SavedPaste {
  path?: string;
  name?: string;
  error?: string;
}
