// A host that some of a demo's projects are on: its name, which their badges show, and
// whether the app can't reach it now (offline).
export interface DemoHost {
  id: number;
  name: string;
  offline: boolean;
}
