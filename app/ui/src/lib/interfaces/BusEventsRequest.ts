// How the Performance page asks for the newest events that the event buses of the app and its hosts
// have received (see BusEventsUpdate).
export interface BusEventsRequest {
  // How many of them it wants at the most.
  limit: number;
  // The revision of the reading that the page has, which it doesn't need again.
  seen?: string;
  // Whether the app first tries again to reach each host that's offline, as when you press Refresh.
  reconnects?: boolean;
}
