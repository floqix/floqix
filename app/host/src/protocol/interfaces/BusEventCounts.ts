// How many events an event bus's store has in all (count), and how many of them are still on the
// bus (onBus).
export interface BusEventCounts {
  count: number;
  onBus: number;
}
