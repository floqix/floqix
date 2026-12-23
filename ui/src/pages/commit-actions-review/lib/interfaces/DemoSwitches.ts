// What the switches over the demos are set to (see DemoSettings): how wide the side panel
// is, in px (width), whether the commits are pushed (pushed), and whether the panel has
// the Artifacts and Performance tabs that are coming to its top right corner (tabs).
export interface DemoSwitches {
  width: number;
  pushed: boolean;
  tabs: boolean;
}
