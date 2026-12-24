// A place a demo's project can run other than in Floqix on this computer: the app's
// container on a computer (container), or another computer that the host server runs on,
// reached over SSH (host), by the name the app knows it by, and whether the app can't
// reach it just now (offline).
export interface SamplePlace {
  id: number;
  name: string;
  kind: 'container' | 'host';
  offline?: boolean;
}
