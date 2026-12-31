// Where a session works: the ID of the project it's in, its folder, and the ID of the host that's on.
// Each is left out when there's none: a session in no project works on the local machine, in the
// folder the app started in.
export interface SessionPlace {
  projectId?: number;
  folder?: string;
  hostId?: number;
}
