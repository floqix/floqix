// An event's details, as JSON can hold them, the value of each by the name of its class's field
// (see BusEvent.metadata).
export interface BusEventMetadata {
  [name: string]: unknown;
}
