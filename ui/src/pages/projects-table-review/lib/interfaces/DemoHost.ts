// A host that some of a demo's projects are on: its name, whether it's a container or an SSH
// host (kind), and whether the app can't reach it now (offline).
export interface DemoHost {
  id: number;
  name: string;
  kind: 'container' | 'ssh';
  offline: boolean;
}
