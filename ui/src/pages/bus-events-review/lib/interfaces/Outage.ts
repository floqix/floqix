// A while in which the app couldn't reach a host, from one time to another (Date.now() times), so
// what was published there meanwhile never reached it. Its ID is one of the events', which keeps
// its place among them.
export interface Outage {
  is: 'outage';
  id: number;
  hostId: number;
  from: number;
  to: number;
}
