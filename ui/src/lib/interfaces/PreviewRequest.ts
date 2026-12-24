// A page Claude made for you to look at, a preview, as the page asks for it (see
// PreviewPage in bridge.ts): its file, as an absolute path on the machine the chat works on
// (file), and the ID of the host that is (hostId), or none for the local machine.
export interface PreviewRequest {
  file: string;
  hostId?: number;
}
