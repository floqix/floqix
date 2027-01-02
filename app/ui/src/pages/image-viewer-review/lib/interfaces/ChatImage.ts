// An image in the demos' chat: its name, which is its file's, or its text when it's in Claude's
// reply, its URL, and its size in px.
export interface ChatImage {
  name: string;
  url: string;
  width: number;
  height: number;
}
