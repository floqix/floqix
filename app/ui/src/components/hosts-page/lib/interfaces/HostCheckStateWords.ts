// What a screen reader hears of a host's check before what it found, as its icon says it,
// for each state a check can be in (see HostCheck): it passed (found), it failed, it wasn't
// checked (pending), or it's under way (running).
export interface HostCheckStateWords {
  found: string;
  failed: string;
  pending: string;
  running: string;
}
