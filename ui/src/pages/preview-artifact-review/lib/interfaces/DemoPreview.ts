// A preview a demo's session made, as Claude would report it to the side panel: what it
// shows (title), the file Claude wrote it in, from the session's folder (file), the page
// itself (html), and when Claude reported it (reportedAt, a Date.now() time).
export interface DemoPreview {
  title: string;
  file: string;
  html: string;
  reportedAt: number;
}
