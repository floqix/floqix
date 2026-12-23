// A project in a demo's sidebar, as the app keeps one (see Project in bridge.ts): its
// number, its name, its folder (path), the host it's on (hostId), or none for this
// computer, and whether its sessions show under it (open).
export interface DemoProject {
  id: number;
  name: string;
  path: string;
  hostId?: number;
  open: boolean;
}
