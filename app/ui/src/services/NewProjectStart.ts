// Where the New project dialog starts (see NewProjectOpener): on the project on the host whose
// ID is hostId, on the step that asks which kind of host to add (addHost), or on the local
// machine's project (localProject), or, with none of them, where it starts from the
// sidebar's +.
export interface NewProjectStart {
  hostId?: number;
  addHost?: boolean;
  localProject?: boolean;
}
