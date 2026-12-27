// How many events the store of an event bus has in all (count), and how many of them are still on
// the bus (onBus), as it counts them (see BusEventStore.list).
export interface BusEventCounts {
  count: number;
  onBus: number;
}
