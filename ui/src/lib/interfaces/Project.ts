// A folder with a name, which tabs can be in (see Sessions): on the local machine, or on
// the host with the ID hostId, when it has one. open says whether the sidebar shows its
// tabs.
export interface Project {
  id: number;
  name: string;
  path: string;
  open: boolean;
  hostId?: number;
}
