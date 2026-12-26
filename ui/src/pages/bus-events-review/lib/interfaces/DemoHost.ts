// A host in the demos, which has an event bus of its own: its name and its kind. The app can't
// reach one that has been offline since a time (offlineSince, a Date.now() time). One whose host
// server is from before the app could ask it for its events has the version it runs (version) and
// the one that has them (update).
export interface DemoHost {
  id: number;
  name: string;
  kind: 'local' | 'container' | 'ssh';
  offlineSince?: number;
  version?: string;
  update?: string;
}
