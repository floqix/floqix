// A project in a demo: its name and folder, and where it is, on the local machine, in a
// container or on an SSH host (host, the container's or the host's name).
export interface DemoProject {
  id: number;
  name: string;
  path: string;
  where: 'local' | 'container' | 'ssh';
  host?: string;
}
